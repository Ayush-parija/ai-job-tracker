import re
from openai import OpenAI
from django.conf import settings
from rest_framework import permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.jobs.models import JobApplication
from apps.documents.models import Resume, CoverLetter


def extract_text_from_resume(resume):
    """Extract plain text from a PDF or DOCX resume."""
    ext = resume.original_filename.rsplit('.', 1)[-1].lower()
    try:
        if ext == 'pdf':
            import PyPDF2
            reader = PyPDF2.PdfReader(resume.file)
            return ' '.join(page.extract_text() or '' for page in reader.pages)
        elif ext in ('docx', 'doc'):
            import docx
            doc = docx.Document(resume.file)
            return ' '.join(para.text for para in doc.paragraphs)
    except Exception:
        pass
    return ''


def extract_keywords(text):
    """Simple keyword extractor — splits on non-alphanumeric, filters stopwords."""
    stopwords = {
        'and','the','for','with','that','this','have','from','are',
        'you','your','our','will','all','can','been','their','has',
        'they','not','but','more','also','any','its','was','were',
        'a','an','to','in','is','of','at','by','it','as','be','we',
        'on','or','if','do','so','my','me','us','no','up','he','she',
    }
    words = re.findall(r'[a-zA-Z]{3,}', text.lower())
    return set(w for w in words if w not in stopwords)


class GenerateCoverLetterView(APIView):
    permission_classes = (permissions.IsAuthenticated,)

    def post(self, request):
        if not settings.OPENAI_API_KEY:
            return Response(
                {'error': 'OpenAI API key not configured.'},
                status=status.HTTP_503_SERVICE_UNAVAILABLE
            )

        job_id = request.data.get('job_application_id')
        resume_id = request.data.get('resume_id')
        extra_context = request.data.get('extra_context', '')

        if not job_id:
            return Response({'error': 'job_application_id is required.'}, status=status.HTTP_400_BAD_REQUEST)

        try:
            job = JobApplication.objects.get(id=job_id, user=request.user)
        except JobApplication.DoesNotExist:
            return Response({'error': 'Job application not found.'}, status=status.HTTP_404_NOT_FOUND)

        resume_text = ''
        if resume_id:
            try:
                resume = Resume.objects.get(id=resume_id, user=request.user)
                resume_text = extract_text_from_resume(resume)
            except Resume.DoesNotExist:
                pass

        user = request.user
        prompt = f"""You are an expert career coach. Write a compelling, professional cover letter for the following job application.

Applicant: {user.get_full_name() or user.username}
Company: {job.company_name}
Role: {job.role}
Job Description:
{job.job_description[:3000]}

{'Resume/Skills Summary:' + chr(10) + resume_text[:2000] if resume_text else ''}
{'Additional Context:' + chr(10) + extra_context if extra_context else ''}

Write a tailored 3-paragraph cover letter. Be specific, confident, and professional. Do not use generic phrases. Address the hiring manager."""

        try:
            client = OpenAI(api_key=settings.OPENAI_API_KEY)
            response = client.chat.completions.create(
                model='gpt-4o',
                messages=[{'role': 'user', 'content': prompt}],
                max_tokens=800,
                temperature=0.7,
            )
            cover_letter_text = response.choices[0].message.content.strip()
        except Exception as e:
            return Response({'error': f'OpenAI error: {str(e)}'}, status=status.HTTP_502_BAD_GATEWAY)

        return Response({
            'cover_letter': cover_letter_text,
            'job_application_id': job.id,
        })


class AnalyzeResumeView(APIView):
    permission_classes = (permissions.IsAuthenticated,)

    def post(self, request):
        job_id = request.data.get('job_application_id')
        resume_id = request.data.get('resume_id')

        if not job_id or not resume_id:
            return Response(
                {'error': 'job_application_id and resume_id are required.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            job = JobApplication.objects.get(id=job_id, user=request.user)
            resume = Resume.objects.get(id=resume_id, user=request.user)
        except (JobApplication.DoesNotExist, Resume.DoesNotExist):
            return Response({'error': 'Job or resume not found.'}, status=status.HTTP_404_NOT_FOUND)

        job_keywords = extract_keywords(job.job_description)
        resume_text = extract_text_from_resume(resume)
        resume_keywords = extract_keywords(resume_text)

        missing = sorted(job_keywords - resume_keywords)
        matched = sorted(job_keywords & resume_keywords)
        match_score = round(len(matched) / len(job_keywords) * 100, 1) if job_keywords else 0.0

        return Response({
            'match_score': match_score,
            'matched_keywords': matched[:30],
            'missing_keywords': missing[:30],
            'total_job_keywords': len(job_keywords),
            'total_matched': len(matched),
        })
