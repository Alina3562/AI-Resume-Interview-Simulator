import os

from groq import Groq

from dotenv import load_dotenv

load_dotenv()


class QuestionGenerator:

    def __init__(self):

        api_key = os.getenv("GROQ_API_KEY")

        self.client = Groq(api_key=api_key)


    def build_prompt(self, resume_data):

        prompt = f"""
You are an expert technical interviewer.

Generate exactly 10 interview questions based on the candidate's resume.

Candidate Information

Name:
{resume_data.get("name","")}

Skills:
{", ".join(resume_data.get("skills", []))}

Education:
{", ".join(resume_data.get("education", []))}

Projects:
{", ".join(resume_data.get("projects", []))}

Experience:
{", ".join(resume_data.get("experience", []))}

Certifications:
{", ".join(resume_data.get("certifications", []))}

Rules:

1. Generate exactly 10 questions.
2. Questions must be resume-based.
3. Mix technical and HR questions.
4. Do not include numbering other than 1-10.
5. Keep questions clear.
6. Return only the questions.
"""

        return prompt


    def generate_questions(self, resume_data):

        try:

            prompt = self.build_prompt(resume_data)

            response = self.client.chat.completions.create(

                model="llama-3.3-70b-versatile",

                messages=[
                    {
                        "role": "system",
                        "content": "You are a professional technical interviewer."
                    },
                    {
                        "role": "user",
                        "content": prompt
                    }
                ],

                temperature=0.7,

                max_tokens=800

            )

            text = response.choices[0].message.content.strip()

            questions = []

            for line in text.split("\n"):

                line = line.strip()

                if not line:

                    continue

                if "." in line[:4]:

                    line = line.split(".", 1)[1].strip()

                elif ")" in line[:4]:

                    line = line.split(")", 1)[1].strip()

                if line:

                    questions.append(line)

            while len(questions) < 10:

                questions.append("Tell me about yourself.")

            return questions[:10]

        except Exception as e:

            print("Groq Error :", e)

            return [

                "Tell me about yourself.",

                "Explain your final year project.",

                "Why should we hire you?",

                "What are your strengths?",

                "Describe a challenge you solved.",

                "Explain one Python project.",

                "How do you handle deadlines?",

                "What is your biggest achievement?",

                "Where do you see yourself in five years?",

                "Do you have any questions for us?"

            ]


generator = QuestionGenerator()


def generate_questions(resume_data):

    return generator.generate_questions(resume_data)