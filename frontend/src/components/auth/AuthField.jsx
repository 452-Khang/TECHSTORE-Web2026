import { useState } from 'react';
import StoreIcon from '../StoreIcon.jsx';

export default function AuthField({ name, label, type = 'text', hint, errors = [], ...inputProps }) {
  const [visible, setVisible] = useState(false);
  const id = `auth-${name}`;
  const isPassword = type === 'password';
  const describedBy = [hint && `${id}-hint`, errors.length > 0 && `${id}-error`]
    .filter(Boolean).join(' ') || undefined;

  return (
    <div className="auth-field">
      <label htmlFor={id}>{label}</label>
      <div className="auth-input-wrap">
        <input
          {...inputProps}
          id={id}
          name={name}
          className={isPassword ? 'auth-input has-toggle' : 'auth-input'}
          type={isPassword && visible ? 'text' : type}
          aria-invalid={errors.length > 0 || undefined}
          aria-describedby={describedBy}
        />
        {isPassword && (
          <button
            className="password-toggle"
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
      {hint && <p className="auth-hint" id={`${id}-hint`}>{hint}</p>}
      {errors.length > 0 && (
        <ul className="auth-field-errors" id={`${id}-error`} role="alert">
          {errors.map((error, index) => <li key={index}>{error}</li>)}
        </ul>
      )}
    </div>
  );
}
