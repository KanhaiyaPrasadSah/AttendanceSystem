import LoginForm from './login.jsx';

export const metadata = {
  title: 'Login | Attendance System',
  description: 'Access portal for staff members and system administrators.',
};

export default function LoginPage() {
  return (
    <main>
      <LoginForm />
    </main>
  );
}