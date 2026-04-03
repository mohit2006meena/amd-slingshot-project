import { NextResponse } from 'next/server';
import { updateAppointment, deleteAppointment } from '@/lib/db';

export async function PUT(request, { params }) {
  try {
    const { id } = await params;
    const body = await request.json();
    const updated = updateAppointment(id, { ...body, updatedAt: new Date().toISOString() });
    if (!updated) return NextResponse.json({ error: 'Appointment not found' }, { status: 404 });
    return NextResponse.json(updated);
  } catch (err) {
    console.error('PUT /api/appointments/[id]', err);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  try {
    const { id } = await params;
    deleteAppointment(id);
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('DELETE /api/appointments/[id]', err);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
