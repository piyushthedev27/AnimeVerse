import { NextRequest } from 'next/server';
import { headers } from 'next/headers';
import { Webhook } from 'svix';
import connectDB from '@/lib/mongodb';
import User from '@/lib/models/User';

const webhookSecret = process.env.CLERK_WEBHOOK_SECRET;

type ClerkWebhookEvent = {
  type: string;
  data: {
    id: string;
    email_addresses?: Array<{ email_address: string }>;
    first_name?: string;
    last_name?: string;
    username?: string;
    profile_image_url?: string;
  };
};

export async function POST(request: NextRequest) {
  try {
    // Check if webhook secret is configured
    if (!webhookSecret) {
      console.error('CLERK_WEBHOOK_SECRET is not configured');
      return new Response('Webhook secret not configured', {
        status: 500,
      });
    }

    // Get the headers
    const headerPayload = await headers();
    const svix_id = headerPayload.get('svix-id');
    const svix_timestamp = headerPayload.get('svix-timestamp');
    const svix_signature = headerPayload.get('svix-signature');

    // If there are no headers, error out
    if (!svix_id || !svix_timestamp || !svix_signature) {
      return new Response('Error occurred -- no svix headers', {
        status: 400,
      });
    }

    // Get the body
    const payload = await request.json();
    const body = JSON.stringify(payload);

    // Create a new Svix instance with your secret.
    const wh = new Webhook(webhookSecret);

    let evt: ClerkWebhookEvent;

    // Verify the payload with the headers
    try {
      evt = wh.verify(body, {
        'svix-id': svix_id,
        'svix-timestamp': svix_timestamp,
        'svix-signature': svix_signature,
      }) as ClerkWebhookEvent;
    } catch (err) {
      console.error('Error verifying webhook:', err);
      return new Response('Error occurred', {
        status: 400,
      });
    }

    // Connect to database
    await connectDB();

    // Handle the webhook
    const eventType = evt.type;

    console.log(`Webhook received: ${eventType}`);

    switch (eventType) {
      case 'user.created':
        await handleUserCreated(evt.data);
        break;
      case 'user.updated':
        await handleUserUpdated(evt.data);
        break;
      case 'user.deleted':
        await handleUserDeleted(evt.data);
        break;
      default:
        console.log(`Unhandled webhook event: ${eventType}`);
    }

    return new Response('Webhook processed successfully', { status: 200 });
  } catch (error) {
    console.error('Webhook error:', error);
    return new Response('Error processing webhook', { status: 500 });
  }
}

async function handleUserCreated(userData: {
  id: string;
  email_addresses?: Array<{ email_address: string }>;
  first_name?: string;
  last_name?: string;
  username?: string;
  profile_image_url?: string;
}) {
  try {
    console.log('Creating user:', userData.id);

    const user = new User({
      clerkId: userData.id,
      email: userData.email_addresses?.[0]?.email_address || '',
      firstName: userData.first_name || '',
      lastName: userData.last_name || '',
      username: userData.username || '',
      profileImage: userData.profile_image_url || '',
      preferences: {
        favoriteGenres: [],
        preferredRating: 7.0,
        watchingPreferences: {
          episodeLength: 'medium',
          status: 'both'
        }
      },
      lastLoginAt: new Date()
    });

    await user.save();
    console.log('User created successfully:', user._id);
  } catch (error) {
    console.error('Error creating user:', error);
    throw error;
  }
}

async function handleUserUpdated(userData: {
  id: string;
  email_addresses?: Array<{ email_address: string }>;
  first_name?: string;
  last_name?: string;
  username?: string;
  profile_image_url?: string;
}) {
  try {
    console.log('Updating user:', userData.id);

    const updateData = {
      email: userData.email_addresses?.[0]?.email_address || '',
      firstName: userData.first_name || '',
      lastName: userData.last_name || '',
      username: userData.username || '',
      profileImage: userData.profile_image_url || '',
      lastLoginAt: new Date()
    };

    const user = await User.findOneAndUpdate(
      { clerkId: userData.id },
      updateData,
      { new: true, upsert: true }
    );

    console.log('User updated successfully:', user._id);
  } catch (error) {
    console.error('Error updating user:', error);
    throw error;
  }
}

async function handleUserDeleted(userData: {
  id: string;
}) {
  try {
    console.log('Deleting user:', userData.id);

    await User.findOneAndDelete({ clerkId: userData.id });
    console.log('User deleted successfully');
  } catch (error) {
    console.error('Error deleting user:', error);
    throw error;
  }
}