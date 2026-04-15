import { Suspense } from 'react'
import SignInForm from './sign-in-form'

export default function SignIn() {
  return (
    <Suspense>
      <SignInForm />
    </Suspense>
  )
}