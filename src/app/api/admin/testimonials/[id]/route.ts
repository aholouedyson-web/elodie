import { NextResponse } from 'next/server';
import { updateTestimonialApproval, deleteTestimonial } from '@/lib/dataStore';
import { isAdminAuthenticated } from '@/lib/auth';

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Non autorisé.' }, { status: 401 });
  }

  const { id } = await params;
  const body = await request.json();

  await updateTestimonialApproval(id, Boolean(body.is_approved));
  return NextResponse.json({ success: true });
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Non autorisé.' }, { status: 401 });
  }

  const { id } = await params;
  await deleteTestimonial(id);
  return NextResponse.json({ success: true });
}
