import os
from groq import Groq
from dotenv import load_dotenv

load_dotenv()


class InterviewEvaluator:

    def __init__(self):

        api_key = os.getenv("GROQ_API_KEY")

        if not api_key:
            raise ValueError("GROQ_API_KEY not found in .env")

        self.client = Groq(api_key=api_key)

    def build_prompt(self, questions, answers):

        prompt = """
You are a strict Senior HR and Technical Interviewer.

Your job is to evaluate ONLY the answers provided by the candidate.

STRICT RULES:

1. NEVER assume an answer.
2. NEVER reward an unanswered question.
3. If an answer is empty, whitespace, or "[NO ANSWER PROVIDED]", give:
   Score: 0/10
   Feedback: No answer submitted.
4. If ALL answers are empty:
   Overall Score MUST be 0/100.
   Performance MUST be Poor.
5. Score honestly and realistically.

Return ONLY this format.

Overall Score: <number>

Performance: Poor / Fair / Good / Excellent

Strengths:
- ...
- ...
- ...

Weaknesses:
- ...
- ...
- ...

Suggestions:
- ...
- ...
- ...

Question Evaluation

"""

        for i, (q, a) in enumerate(zip(questions, answers), start=1):

            answer = a.strip()

            if answer == "":
                answer = "[NO ANSWER PROVIDED]"

            prompt += f"""
Question {i}

Question:
{q}

Answer:
{answer}

Score:

Feedback:

"""

        return prompt

    def evaluate(self, questions, answers):

        # -------------------------------
        # If every answer is empty
        # -------------------------------

        answered = [a for a in answers if a.strip()]

        if len(answered) == 0:

            return """
Overall Score: 0

Performance: Poor

Strengths:
- No answers were submitted.

Weaknesses:
- Every interview question was left unanswered.
- Technical knowledge could not be evaluated.
- Communication skills could not be evaluated.

Suggestions:
- Attempt every interview question.
- Practice technical concepts.
- Improve confidence before interviews.

Question Evaluation

"""

        try:

            prompt = self.build_prompt(questions, answers)

            response = self.client.chat.completions.create(

                model="llama-3.3-70b-versatile",

                messages=[

                    {
                        "role": "system",
                        "content": "You are a strict interview evaluator. Never invent candidate answers."
                    },

                    {
                        "role": "user",
                        "content": prompt
                    }

                ],

                temperature=0,

                max_tokens=2000

            )

            return response.choices[0].message.content

        except Exception as e:

            print("Groq Error:", e)

            return f"""
Overall Score: 0

Performance: Evaluation Failed

Strengths:
-

Weaknesses:
- AI evaluation could not be completed.

Suggestions:
- Verify the Groq API key.
- Check your internet connection.
- Try again later.

Question Evaluation

Error:
{str(e)}
"""


evaluator = InterviewEvaluator()


def evaluate_answers(questions, answers):

    return evaluator.evaluate(questions, answers)