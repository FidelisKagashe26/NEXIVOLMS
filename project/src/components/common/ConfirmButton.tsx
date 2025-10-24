import React from 'react';

type Props = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  confirmText?: string;
};

export default function ConfirmButton({ confirmText, onClick, children, ...rest }: Props) {
  return (
    <button
      {...rest}
      onClick={(e) => {
        const ok = window.confirm(confirmText || 'Are you sure?');
        if (ok && onClick) onClick(e);
      }}
    >
      {children}
    </button>
  );
}
