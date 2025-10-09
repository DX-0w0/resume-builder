
import os
from flask import Flask, request, jsonify, send_file
from flask_cors import CORS
import google.generativeai as genai
from docx import Document
import PyPDF2

# Configure the Gemini API key
# Make sure to set the GOOGLE_API_KEY environment variable
genai.configure(api_key=os.environ.get("GEMINI_API_KEY"))

app = Flask(__name__)
CORS(app)

@app.route("/transcribe", methods=["POST"])
def transcribe_resume():
    if "resume" not in request.files:
        return jsonify({"error": "No resume file provided"}), 400

    resume_file = request.files["resume"]
    job_description = request.form.get("job_description", "")

    resume_text = ""
    if resume_file.filename.endswith(".docx"):
        doc = Document(resume_file)
        resume_text = "\n".join([para.text for para in doc.paragraphs])
    elif resume_file.filename.endswith(".pdf"):
        pdf_reader = PyPDF2.PdfReader(resume_file)
        for page in pdf_reader.pages:
            resume_text += page.extract_text()
    elif resume_file.filename.endswith(".doc"):
        # Handle .doc files if possible (requires additional libraries)
        return jsonify({"error": ".doc files are not supported yet"}), 400
    else:
        return jsonify({"error": "Unsupported file type"}), 400

    # Use the Gemini API to improve the resume
    # model = genai.GenerativeModel('gemini-pro')
    # prompt = f"""
    # Analyze the following resume and job description.
    # Improve the resume by incorporating keywords from the job description
    # to make it more likely to pass an Applicant Tracking System (ATS).
    # Keep the original format and structure of the resume.
    # Preserve any links found in the resume.

    # Resume:
    # {resume_text}

    # Job Description:
    # {job_description}
    # """
    # response = model.generate_content(prompt)

    # Create a new DOCX file with the improved resume
    new_resume_doc = Document()
    new_resume_doc.add_paragraph(resume_text)
    new_resume_doc.save("improved_resume.docx")

    return send_file("improved_resume.docx", as_attachment=True)

if __name__ == "__main__":
    app.run(debug=True, host='localhost', port=int(os.environ.get("SERVER_PORT", 3000)))
