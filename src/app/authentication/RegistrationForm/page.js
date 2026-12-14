import RegistrationForm from './register.jsx';

// Server-side configuration for the page's HTML head metadata
export const metadata = {
  title: 'Register',
  description: 'Create a new staff or user account for the attendance management application.',
};

export default function RegistrationPage() {
  return (
    <main>
      {/* Rendering your interactive form client component */}
      <RegistrationForm />
    </main>
  );
}