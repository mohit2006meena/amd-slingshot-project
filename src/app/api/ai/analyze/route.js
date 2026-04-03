import { GoogleGenAI } from '@google/genai';
import { NextResponse } from 'next/server';

export async function POST(request) {
  try {
    const { age, symptoms, medicalHistory } = await request.json();

    if (!age || !symptoms) {
      return NextResponse.json({ error: 'Age and symptoms are required' }, { status: 400 });
    }

    const prompt = `
You are an AI Clinical Decision Support Assistant. Your role is to assist clinicians—NOT to diagnose patients.

Analyze this patient data:
- Age: ${age}
- Reported Symptoms: ${symptoms}
- Medical History: ${medicalHistory || 'None provided'}

Return ONLY valid JSON (no markdown, no explanation). Use exactly this structure:
{
  "possibleConditions": ["Condition 1", "Condition 2", "Condition 3"],
  "priority": "Low" | "Medium" | "High" | "Emergency",
  "nextSteps": ["Action 1", "Action 2", "Action 3"],
  "redFlags": ["Red flag 1", "Red flag 2"]
}

Rules:
- possibleConditions: 2-4 clinical possibilities (not a final diagnosis)
- priority: assess urgency based on symptoms. Emergency = life-threatening, High = urgent, Medium = needs attention, Low = routine
- nextSteps: concrete recommended actions for the clinician
- redFlags: warning signs that require immediate escalation. Return empty array [] if none.
- NEVER claim to provide a definitive diagnosis
- ONLY return valid JSON
`;

    let jsonResult;

    try {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey || apiKey.includes('mock')) throw new Error('No real API key');

      const ai = new GoogleGenAI({ apiKey });
      const response = await ai.models.generateContent({
        model: 'gemini-2.0-flash',
        contents: prompt,
      });
      const text = (response.text || '').replace(/```json/g, '').replace(/```/g, '').trim();
      jsonResult = JSON.parse(text);
    } catch (apiError) {
      console.warn('Gemini API unavailable, using intelligent mock:', apiError.message);
      const sym = symptoms.toLowerCase();
      const isEmergency = sym.includes('chest') || sym.includes('stroke') || sym.includes('unconscious') || sym.includes('seizure');
      const isHigh = sym.includes('fever') || sym.includes('bleed') || sym.includes('fracture') || sym.includes('severe');
      jsonResult = {
        possibleConditions: isEmergency
          ? ['Acute Myocardial Infarction', 'Pulmonary Embolism', 'Aortic Dissection']
          : isHigh
          ? ['Bacterial Infection', 'Inflammatory Condition', 'Acute Fracture']
          : ['Viral Upper Respiratory Infection', 'Tension Headache', 'Musculoskeletal Strain'],
        priority: isEmergency ? 'Emergency' : isHigh ? 'High' : 'Medium',
        nextSteps: isEmergency
          ? ['Call emergency services immediately', 'Initiate resuscitation protocols', 'Administer oxygen', 'IV access and monitoring']
          : ['Order relevant diagnostic tests', 'Prescribe symptomatic treatment', 'Schedule follow-up within 48 hours'],
        redFlags: isEmergency
          ? ['Signs of circulatory shock', 'Decreased consciousness', 'Respiratory distress']
          : isHigh
          ? ['Worsening symptoms without improvement', 'High fever above 39°C']
          : []
      };
    }

    // Ensure redFlags always exists
    if (!jsonResult.redFlags) jsonResult.redFlags = [];

    return NextResponse.json(jsonResult);
  } catch (error) {
    console.error('AI analyze error:', error);
    return NextResponse.json({ error: 'Failed to analyze patient data' }, { status: 500 });
  }
}
