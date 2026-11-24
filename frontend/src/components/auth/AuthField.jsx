import { useState } from 'react';
import StoreIcon from '../StoreIcon.jsx';

export default function AuthField({ name, label, type = 'text', hint, errors = [], ...inputProps }) {
  const [visible, setVisible] = useState(false);
  const id = `auth-${name}`;
  const isPassword = type === 'password';
  const describedBy = [hint && `${id}-hint`, errors.length > 0 && `${id}-error`]
    .filter(Boolean).join(' ') || undefined;

  return (
    <div className={`
auth-field
  component:min-w-0 component:[&_label]:mb-[8px] component:[&_label]:block component:[&_label]:text-[length:13px] component:[&_label]:[line-height:21px]
  component:[&_label]:[font-weight:500]
`}>
      <label htmlFor={id}>{label}</label>
      <div className="auth-input-wrap component:relative">
        <input
          {...inputProps}
          id={id}
          name={name}
          className={(isPassword ? 'auth-input has-toggle' : 'auth-input' || '') + " component:block component:h-[46px] component:w-full component:min-w-0 component:text-[length:14px] component:text-[color:var(--color-ink)] component:[padding:11px_14px_11px_14px] component:[border-radius:6px] component:[border:1px_solid_#d2d2d2] component:[background:white] component:[&::placeholder]:text-[color:#808080] component:[&::placeholder]:opacity-[1] component:[&.has-toggle]:pr-[48px] component:[&:focus]:[outline:2px_solid_#2563eb26] component:[&:focus]:[outline-offset:1px] component:[&:focus]:[border-color:var(--color-brand)] component:[&[aria-invalid=true]]:[border-color:#b91c1c] component:[.auth-fields:disabled_&]:opacity-[.7] component:max-767:text-[length:16px]"}
          type={isPassword && visible ? 'text' : type}
          aria-invalid={errors.length > 0 || undefined}
          aria-describedby={describedBy}
        />
        {isPassword && (
          <button
            className={`
password-toggle
  component:absolute component:top-[1px] component:right-[1px] component:grid component:h-[44px] component:w-[44px] component:place-items-center
  component:text-[color:#64748b] component:[border-radius:5px] component:[&:hover]:[background:var(--color-surface)]
`}
            type="button"
            onClick={() => setVisible(!visible)}
            aria-label={`${visible ? 'Ẩn' : 'Hiện'} ${label.toLocaleLowerCase('vi-VN')}`}
            aria-controls={id}
            aria-pressed={visible}
          >
            <StoreIcon name={visible ? 'eye-off' : 'eye'} size={20} />
          </button>
        )}
      </div>
      {hint && <p className="auth-hint component:mt-[7px] component:text-[length:12px] component:text-[color:var(--color-muted)] component:[line-height:19px]" id={`${id}-hint`}>{hint}</p>}
      {errors.length > 0 && (
        <ul className="auth-field-errors component:mt-[7px] component:text-[length:13px] component:text-[color:#b91c1c] component:[line-height:21px] component:[overflow-wrap:anywhere]" id={`${id}-error`} role="alert">
          {errors.map((error, index) => <li key={index}>{error}</li>)}
        </ul>
      )}
    </div>
  );
}
