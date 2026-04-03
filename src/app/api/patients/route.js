import { NextResponse } from 'next/server';
import { getPatients, addPatient } from '@/lib/db';
import { v4 as uuidv4 } from 'uuid';

export async function GET() {
  return NextResponse.json(getPatients());
}

export async function POST(request) {
  try {
    const body = await request.json();
    if (!body.name || !body.age || !body.symptoms) {
      return NextResponse.json({ error: 'Missing required fields: name, age, symptoms' }, { status: 400 });
    }
    const newPatient = {
      id: uuidv4(),
      name: body.name.trim(),
      age: Number(body.age),
      symptoms: body.symptoms.trim(),
      medicalHistory: body.medicalHistory?.trim() || '',
      createdAt: new Date().toISOString()
    };
    addPatient(newPatient);
    return NextResponse.json(newPatient, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
