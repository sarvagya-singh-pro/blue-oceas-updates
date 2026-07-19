import { Webhook } from 'svix';
import { headers } from 'next/headers';
import { WebhookEvent } from '@clerk/nextjs/server';
import { prisma } from '@/lib/prisma';
import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  const WEBHOOK_SECRET = process.env.CLERK_WEBHOOK_SECRET;

  if (!WEBHOOK_SECRET) {
    throw new Error('Please add CLERK_WEBHOOK_SECRET from Clerk Dashboard to .env or .env.local');
  }

  const headerPayload = await headers();
  const svix_id = headerPayload.get("svix-id");
  const svix_timestamp = headerPayload.get("svix-timestamp");
  const svix_signature = headerPayload.get("svix-signature");

  if (!svix_id || !svix_timestamp || !svix_signature) {
    return new Response('Error occured -- no svix headers', {
      status: 400
    });
  }

  const payload = await req.json();
  const body = JSON.stringify(payload);

  const wh = new Webhook(WEBHOOK_SECRET);
  let evt: WebhookEvent;

  try {
    evt = wh.verify(body, {
      "svix-id": svix_id,
      "svix-timestamp": svix_timestamp,
      "svix-signature": svix_signature,
    }) as WebhookEvent;
  } catch (err) {
    console.error('Error verifying webhook:', err);
    return new Response('Error occured', {
      status: 400
    });
  }

  const eventType = evt.type;

  try {
    if (!prisma) {
      return NextResponse.json({ success: true }, { status: 200 });
    }

    if (eventType === 'user.created' || eventType === 'user.updated') {
      const { id, email_addresses, first_name, last_name, image_url } = evt.data;
      const primaryEmail = email_addresses[0]?.email_address;
      
      if (!primaryEmail) {
        return new Response('Error: No email found', { status: 400 });
      }

      await prisma.user.upsert({
        where: { clerkId: id },
        create: {
          clerkId: id,
          email: primaryEmail,
          name: `${first_name || ''} ${last_name || ''}`.trim() || 'User',
          avatar: image_url,
        },
        update: {
          email: primaryEmail,
          name: `${first_name || ''} ${last_name || ''}`.trim() || 'User',
          avatar: image_url,
        }
      });
    }

    if (eventType === 'user.deleted') {
      const { id } = evt.data;
      if (id) {
        await prisma.user.delete({
          where: { clerkId: id }
        });
      }
    }

    if (eventType === 'organization.created' || eventType === 'organization.updated') {
      const { id, name, slug } = evt.data;
      
      await prisma.organization.upsert({
        where: { clerkOrgId: id },
        create: {
          clerkOrgId: id,
          name,
          slug: slug || id,
        },
        update: {
          name,
          slug: slug || id,
        }
      });
    }

    if (eventType === 'organization.deleted') {
      const { id } = evt.data;
      if (id) {
        await prisma.organization.delete({
          where: { clerkOrgId: id }
        });
      }
    }

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error) {
    console.error('Error processing webhook:', error);
    return new Response('Internal Server Error', { status: 500 });
  }
}
