'use server';

import { signIn } from '@/auth';
import { AuthError } from 'next-auth';

export async function loginAction(prevState: any, formData: FormData) {
  try {
    await signIn('credentials', {
      username: formData.get('username') as string,
      password: formData.get('password') as string,
      redirect: true,
      redirectTo: '/admin'
    });
  } catch (error) {
    if (error instanceof AuthError) {
      switch (error.type) {
        case 'CredentialsSignin':
          return { message: 'Invalid username or password.' };
        default:
          return { message: 'Something went wrong.' };
      }
    }
    throw error; // Let Next.js handle redirect on success
  }
}
