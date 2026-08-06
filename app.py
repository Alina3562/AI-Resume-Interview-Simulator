import os
import json
import re

from flask import (
    Flask,
    render_template,
    request,
    redirect,
    url_for,
    flash,
    session,
    send_file
)

from werkzeug.utils import secure_filename

from config import Config

from utils.resume_parser import parse_resume
from utils.question_generator import generate_questions
from utils.evaluator import evaluate_answers
from utils.database import (
    create_database,
    save_interview,
    get_all_interviews,
    get_interview
)

from reportlab.pdfgen import canvas


app = Flask(__name__)

app.config.from_object(Config)

os.makedirs(app.config["UPLOAD_FOLDER"], exist_ok=True)

create_database()

# Custom Jinja2 filter to parse JSON strings in templates
@app.template_filter('from_json')
def from_json_filter(value):
    try:
        return json.loads(value) if value else []
    except Exception:
        return []


# ==========================================
# Helper Functions
# ==========================================

def allowed_file(filename):

    return (
        "." in filename and
        filename.rsplit(".", 1)[1].lower()
        in app.config["ALLOWED_EXTENSIONS"]
    )


# ==========================================
# Home
# ==========================================

@app.route("/")
def home():

    return render_template("index.html")


# ==========================================
# Upload Page
# ==========================================

@app.route("/upload", methods=["GET", "POST"])
def upload():

    if request.method == "GET":

        return render_template("upload.html")

    if "resume" not in request.files:

        flash("Resume not found.")

        return redirect(request.url)

    file = request.files["resume"]

    if file.filename == "":

        flash("Please select a resume.")

        return redirect(request.url)

    if not allowed_file(file.filename):

        flash("Only PDF files are allowed.")

        return redirect(request.url)

    filename = secure_filename(file.filename)

    filepath = os.path.join(
        app.config["UPLOAD_FOLDER"],
        filename
    )

    file.save(filepath)

    session["resume_path"] = filepath

    return redirect(url_for("processing"))


# ==========================================
# Processing
# ==========================================

@app.route("/processing")
def processing():

    if "resume_path" not in session:

        flash("Please upload your resume first.")

        return redirect(url_for("upload"))

    resume_path = session["resume_path"]

    try:

        resume_data = parse_resume(resume_path)

        session["resume_data"] = resume_data

        questions = generate_questions(resume_data)

        session["questions"] = questions

        session["answers"] = [""] * len(questions)

        return render_template("processing.html")

    except Exception as e:

        print("Processing Error :", e)

        flash("Unable to process resume.")

        return redirect(url_for("upload"))


# ==========================================
# Interview
# ==========================================

@app.route("/interview")
def interview():

    if "questions" not in session:

        flash("Please upload your resume first.")

        return redirect(url_for("upload"))

    return render_template(

        "interview.html",

        candidate=session["resume_data"],

        questions=session["questions"]

    )


# ==========================================
# Save Answers
# ==========================================

@app.route("/save_answers", methods=["POST"])
def save_answers():

    data = request.get_json()

    answers = data.get("answers", [])

    session["answers"] = answers

    return {

        "success": True

    }


# ==========================================
# Submit Interview
# ==========================================

@app.route("/submit_interview", methods=["POST"])
def submit_interview():

    if "questions" not in session:

        return {

            "success": False,
            "message": "Interview session expired."

        }, 400

    data = request.get_json()

    answers = data.get("answers", [])

    questions = session["questions"]

    session["answers"] = answers

    # ==============================
    # AI Evaluation
    # ==============================

    evaluation = evaluate_answers(

        questions,

        answers

    )

    session["evaluation"] = evaluation

    # ==============================
    # Extract Score
    # ==============================

    score = 0

    try:

        match = re.search(

            r"Overall\s*Score\s*:?\s*(\d+)",

            evaluation,

            re.IGNORECASE

        )

        if match:

            score = int(match.group(1))

    except Exception as e:

        print("Score Extraction Error:", e)

        score = 0

    session["score"] = score

    # ==============================
    # Resume Data
    # ==============================

    resume = session["resume_data"]

    # ==============================
    # Save Interview
    # ==============================

    save_interview(

        candidate_name=resume.get("name", ""),

        email=resume.get("email", ""),

        phone=resume.get("phone", ""),

        skills=", ".join(resume.get("skills", [])),

        questions=json.dumps(questions),

        answers=json.dumps(answers),

        evaluation=evaluation,

        score=score

    )

    return {

        "success": True,

        "redirect": url_for("dashboard")

    }


# ==========================================
# Dashboard
# ==========================================

@app.route("/dashboard")
def dashboard():

    if "evaluation" not in session:

        flash("Complete an interview first.")

        return redirect(url_for("upload"))

    return render_template(

        "dashboard.html",

        resume=session.get("resume_data"),

        evaluation=session.get("evaluation"),

        score=session.get("score"),

        questions=session.get("questions"),

        answers=session.get("answers")

    )


# ==========================================
# Interview History
# ==========================================

@app.route("/history")
def history():

    interviews = get_all_interviews()

    return render_template(

        "history.html",

        interviews=interviews

    )


# ==========================================
# Download PDF Report
# ==========================================

@app.route("/download-report")
def download_report():

    if "evaluation" not in session:

        flash("No report available.")

        return redirect(url_for("dashboard"))

    pdf_path = "Interview_Report.pdf"

    pdf = canvas.Canvas(pdf_path)

    pdf.setTitle("Interview Report")

    pdf.setFont("Helvetica-Bold", 18)
    pdf.drawString(50, 800, "AI Resume Interview Report")

    pdf.setFont("Helvetica", 11)

    y = 770

    resume = session.get("resume_data", {})

    pdf.drawString(
        50,
        y,
        f"Candidate : {resume.get('name','N/A')}"
    )

    y -= 20

    pdf.drawString(
        50,
        y,
        f"Email : {resume.get('email','N/A')}"
    )

    y -= 20

    pdf.drawString(
        50,
        y,
        f"Phone : {resume.get('phone','N/A')}"
    )

    y -= 20

    pdf.drawString(
        50,
        y,
        f"Score : {session.get('score',0)} / 100"
    )

    y -= 35

    pdf.setFont("Helvetica-Bold", 13)

    pdf.drawString(
        50,
        y,
        "AI Evaluation"
    )

    y -= 20

    pdf.setFont("Helvetica", 10)

    evaluation = session.get("evaluation", "")

    for line in evaluation.split("\n"):

        if y < 50:

            pdf.showPage()

            pdf.setFont("Helvetica", 10)

            y = 800

        pdf.drawString(50, y, line[:110])

        y -= 15

    pdf.save()

    return send_file(

        pdf_path,

        as_attachment=True

    )


# ==========================================
# View Interview
# ==========================================

@app.route("/history/<int:interview_id>")
def view_interview(interview_id):

    interview = get_interview(interview_id)

    if interview is None:

        flash("Interview not found.")

        return redirect(url_for("history"))

    return render_template(

        "view_interview.html",

        interview=interview

    )


# ==========================================
# Delete Interview
# ==========================================

@app.route("/delete/<int:interview_id>")
def delete_interview_route(interview_id):

    from utils.database import delete_interview

    delete_interview(interview_id)

    flash("Interview deleted successfully.")

    return redirect(url_for("history"))


# ==========================================
# Logout
# ==========================================

@app.route("/logout")
def logout():

    session.clear()

    flash("Session cleared successfully.")

    return redirect(url_for("home"))


# ==========================================
# Error Handlers
# ==========================================

@app.errorhandler(404)
def page_not_found(error):

    return "<h2>404 - Page Not Found</h2>", 404


@app.errorhandler(500)
def internal_server_error(error):

    return "<h2>500 - Internal Server Error</h2>", 500


# ==========================================
# Run Application
# ==========================================

if __name__ == "__main__":

    app.run(

        debug=True,

        host="0.0.0.0",

        port=5000

    )

