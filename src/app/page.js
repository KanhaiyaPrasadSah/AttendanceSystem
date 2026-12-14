import Image from "next/image";
import LoginForm from "./authentication/loginPage/login";
export const metadata = {
  title: 'Login | Attendance System',
  description: 'Access portal for staff members and system administrators.',
};
export default function Home() {
  return (
     <>
      <LoginForm />
     </>
  );
} 
