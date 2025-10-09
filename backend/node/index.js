require('dotenv').config()
const express = require('express')
const multer = require('multer')
const { GoogleGenerativeAI } = require('@google/generative-ai')
const mammoth = require('mammoth')
const pdf = require('pdf-parse')
const cors = require('cors')
const { GoogleGenAI } = require('@google/genai')

const app = express()
const port = process.env.SERVER_PORT || 3000

// Enable CORS for all routes
app.use(cors())

// Set up multer for file uploads
const upload = multer({ storage: multer.memoryStorage() })

// Initialize the Google Generative AI model
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY })

// The AI model configuration
const config = {
  temperature: 0.4,
  topK: 32,
  topP: 1,
  maxOutputTokens: 4096,
}

const model = 'gemini-2.5-flash'

app.get('/', (req, res) => {
  res.send('Hello, World!')
})

// The main route for processing resumes
app.post('/transcribe', upload.single('resume'), async (req, res) => {
  try {
    const jobDescription = req.body.job_description
    const resumeFile = req.file

    if (!resumeFile) {
      return res.status(400).send('No resume file uploaded.')
    }

    let resumeText = ''

    // // Extract text based on file type
    if (resumeFile.mimetype === 'application/pdf') {
      const data = await pdf(resumeFile.buffer)
      resumeText = data.text
    } else if (
      resumeFile.mimetype ===
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ) {
      const { value } = await mammoth.extractRawText({
        buffer: resumeFile.buffer,
      })
      resumeText = value
    } else {
      return res.status(400).send('Unsupported file type.')
    }

    // Prepare the prompt for the AI model
    const prompt = `
      Job Description: ${jobDescription}
      Resume: ${resumeText}
      
      Analyze the following resume and job description.
      Improve the resume by incorporating keywords from the job description
      to make it more likely to pass an Applicant Tracking System (ATS).
      Keep the original format and structure of the resume.
      Preserve any links found in the resume.
    `

    // Generate content with the model
    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
      config: config,
    })
    const text = response.text

    // Send the AI's response back to the client
    res.send(text)
  } catch (error) {
    console.error(error)
    res.status(500).send('An error occurred while processing the resume.')
  }
})

app.listen(port, () => {
  console.log(`Express server listening at http://localhost:${port}`)
})
