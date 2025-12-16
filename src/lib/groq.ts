// Groq API Configuration with level-based prompts
import { EXPERIENCE_LEVELS } from '@/constants';

const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';

export interface ResumeAnalysis {
    name: string;
    email: string;
    phone: string;
    skills: string[];
    experience: string[];
    education: string[];
    summary: string;
    strengths: string[];
    suggestedQuestions: string[];
}

export async function analyzeResumeWithGroq(
    resumeText: string,
    role: string,
    level: string,
    additionalContext: string,
    apiKey: string
): Promise<ResumeAnalysis> {
    // Get level-specific AI prompt
    const levelConfig = EXPERIENCE_LEVELS.find(l => l.value === level);
    const levelPrompt = levelConfig?.aiPrompt || 'Ask appropriate questions for this experience level.';

    const systemPrompt = `You are an expert HR analyst and interviewer. Analyze the given resume and provide structured insights.

IMPORTANT - EXPERIENCE LEVEL GUIDANCE:
The candidate is applying for a "${level}" level position. ${levelPrompt}

Role: "${role}"

Based on this, extract and analyze:
1. Candidate's basic info (name, email, phone)
2. Key skills relevant to the role
3. Work experience highlights  
4. Education background
5. A brief summary of the candidate
6. Strengths for this specific role
7. 7-10 tailored interview questions that match the ${level} experience level

QUESTION DIFFICULTY GUIDELINES:
- For INTERN: Basic concepts, willingness to learn, fundamental knowledge
- For JUNIOR: Entry-level practical skills, basic problem-solving
- For MID-LEVEL: Practical experience, project ownership, technical depth
- For SENIOR: Advanced concepts, system design, architecture, leadership
- For LEAD/MANAGER: Strategic thinking, team management, stakeholder handling

Additional context from interviewer: ${additionalContext || 'None provided'}

Respond in valid JSON format:
{
  "name": "string",
  "email": "string", 
  "phone": "string",
  "skills": ["array of skills"],
  "experience": ["array of experience highlights"],
  "education": ["array of education"],
  "summary": "brief summary",
  "strengths": ["array of strengths"],
  "suggestedQuestions": ["array of ${level}-appropriate interview questions"]
}`;

    try {
        const response = await fetch(GROQ_API_URL, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${apiKey}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                model: 'llama-3.3-70b-versatile',
                messages: [
                    { role: 'system', content: systemPrompt },
                    { role: 'user', content: `Analyze this resume:\n\n${resumeText}` }
                ],
                temperature: 0.3,
                max_tokens: 2500,
            }),
        });

        if (!response.ok) {
            throw new Error(`Groq API error: ${response.statusText}`);
        }

        const data = await response.json();
        const content = data.choices[0]?.message?.content;

        const jsonMatch = content.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
            return JSON.parse(jsonMatch[0]);
        }

        throw new Error('Failed to parse Groq response');
    } catch (error) {
        console.error('Groq API Error:', error);
        throw error;
    }
}
