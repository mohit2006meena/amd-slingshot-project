import { NextResponse } from 'next/server';
import { updatePatient, deletePatient } from '@/lib/db';

export async function PUT(request, { params }) {
  try {
    const { id } = await params;
    const body = await request.json();
    if (!body.name || !body.age || !body.symptoms) {
      return NextResponse.json({ error: 'Missing required fields: name, age, symptoms' }, { status: 400 });
    }
    const updated = updatePatient(id, {
      name: body.name.trim(),
      age: Number(body.age),
      symptoms: body.symptoms.trim(),
      medicalHistory: body.medicalHistory?.trim() || '',
      updatedAt: new Date().toISOString()
    });
    if (!updated) return NextResponse.json({ error: 'Patient not found' }, { status: 404 });
    return NextResponse.json(updated);
  } catch (err) {
    console.error('PUT /api/patients/[id]', err);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  try {
    const { id } = await params;
    deletePatient(id);
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('DELETE /api/patients/[id]', err);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
