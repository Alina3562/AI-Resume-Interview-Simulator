import os
import re
from PyPDF2 import PdfReader


class ResumeParser:

    def __init__(self, file_path):

        self.file_path = file_path

        self.text = ""

        self.data = {
            "name": "",
            "email": "",
            "phone": "",
            "skills": [],
            "education": [],
            "projects": [],
            "experience": [],
            "certifications": [],
            "languages": []
        }


    def extract_text(self):

        try:

            reader = PdfReader(self.file_path)

            content = ""

            for page in reader.pages:

                page_text = page.extract_text()

                if page_text:

                    content += page_text + "\n"

            self.text = content

            return content

        except Exception as e:

            print("Resume Reading Error :", e)

            return ""


    def extract_email(self):

        pattern = r"[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}"

        result = re.findall(pattern, self.text)

        if result:

            self.data["email"] = result[0]


    def extract_phone(self):

        pattern = r"(\+?\d[\d\s\-]{8,15})"

        result = re.findall(pattern, self.text)

        if result:

            self.data["phone"] = result[0]


    def extract_name(self):

        lines = self.text.split("\n")

        for line in lines:

            line = line.strip()

            if len(line) > 3 and len(line.split()) <= 4:

                if "resume" not in line.lower():

                    self.data["name"] = line

                    break


    def extract_skills(self):

        skill_database = [

            "Python",
            "Java",
            "C++",
            "C",
            "JavaScript",
            "HTML",
            "CSS",
            "Bootstrap",
            "Tailwind",
            "React",
            "Node.js",
            "Express",
            "Flask",
            "Django",
            "FastAPI",
            "SQL",
            "MySQL",
            "MongoDB",
            "SQLite",
            "Git",
            "GitHub",
            "Docker",
            "TensorFlow",
            "PyTorch",
            "OpenCV",
            "Pandas",
            "NumPy",
            "Machine Learning",
            "Deep Learning",
            "AI",
            "Data Science",
            "Power BI",
            "Excel",
            "Figma",
            "REST API",
            "API",
            "Linux"
        ]

        found = []

        lower_text = self.text.lower()

        for skill in skill_database:

            if skill.lower() in lower_text:

                found.append(skill)

        self.data["skills"] = list(set(found))


    def extract_section(self, title):

        lines = self.text.split("\n")

        collect = False

        result = []

        stop_words = [

            "education",
            "skills",
            "experience",
            "projects",
            "certifications",
            "languages",
            "references",
            "interests"
        ]

        for line in lines:

            clean = line.strip()

            if clean.lower() == title.lower():

                collect = True

                continue

            if collect:

                if clean.lower() in stop_words:

                    break

                if clean:

                    result.append(clean)

        return result


    def extract_education(self):

        self.data["education"] = self.extract_section("Education")


    def extract_projects(self):

        self.data["projects"] = self.extract_section("Projects")


    def extract_experience(self):

        self.data["experience"] = self.extract_section("Experience")


    def extract_certifications(self):

        self.data["certifications"] = self.extract_section("Certifications")


    def extract_languages(self):

        self.data["languages"] = self.extract_section("Languages")


    def parse(self):

        self.extract_text()

        self.extract_name()

        self.extract_email()

        self.extract_phone()

        self.extract_skills()

        self.extract_education()

        self.extract_projects()

        self.extract_experience()

        self.extract_certifications()

        self.extract_languages()

        return self.data



def parse_resume(file_path):

    parser = ResumeParser(file_path)

    return parser.parse()