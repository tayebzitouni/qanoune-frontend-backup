import Link from 'next/link';
import { useRouter } from 'next/router';
import { ReactNode } from 'react';

interface NavLinkProps {
  href: string;
  exact?: boolean;
  children: any;
  title?: string;
  className?: string;
}

const NavLink = ({ href, exact = false, children, className = '', ...props }: NavLinkProps) => {
  const { pathname } = useRouter();
  const isActive = exact ? pathname === href : pathname.startsWith(href);

  if (isActive) {
    className += ' active';
  }

  return (
    <Link href={href}>
      <a {...props} className={className}>
        {children}
      </a>
    </Link>
  );
};

export default NavLink;
