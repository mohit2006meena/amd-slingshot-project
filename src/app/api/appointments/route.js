import { NextResponse } from 'next/server';
import { getAppointments, addAppointment } from '@/lib/db';
import { v4 as uuidv4 } from 'uuid';

export async function GET() {
  return NextResponse.json(getAppointments());
}

export async function POST(request) {
  try {
    const body = await request.json();
    if (!body.patientId || !body.date) {
      return NextResponse.json({ error: 'Missing required fields: patientId, date' }, { status: 400 });
    }
    const newAppt = {
      id: uuidv4(),
      patientId: body.patientId,
      patientName: body.patientName || 'Unknown',
      date: body.date,
      priority: body.priority || 'Medium',
      status: 'active',
      notes: body.notes || '',
      createdAt: new Date().toISOString()
    };
    addAppointment(newAppt);
    return NextResponse.json(newAppt, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
