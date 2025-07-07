import React, { useState } from 'react';
import { useAuth } from '../store/AuthContext';

interface AuthFormProps {
  mode: 'login' | 'register';
  onToggleMode: () => void;
}

export const AuthForm: React.FC<AuthFormProps> = ({ mode, onToggleMode }) => {
  const { login, register } = useAuth();
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      if (mode === 'login') {
        await login(formData.username, formData.password);
      } else {
        if (formData.password !== formData.confirmPassword) {
          throw new Error('Passwords do not match');
        }
        await register(formData.username, formData.email, formData.password);
      }
    } catch (error: any) {
      setError(error.response?.data || error.message || 'An error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  return (
        <div style={{ 
          minHeight: '100vh', 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center',
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          padding: '2rem'
        }}>
          <div className="card" style={{ 
            width: '100%', 
            maxWidth: '420px',
            padding: '2.5rem',
            boxShadow: '0 25px 50px -12px rgb(0 0 0 / 0.25)',
            margin: '0 auto 0 -1rem'
          }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <h1 style={{ 
            margin: '0 0 0.5rem 0', 
            fontSize: '2rem', 
            fontWeight: '800',
            fontFamily: "'Space Grotesk', 'Inter', sans-serif",
            background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            letterSpacing: '-0.025em'
          }}>
            🧠 KvizHub
          </h1>
          <h2 style={{ 
            margin: '0 0 0.5rem 0', 
            fontSize: '1.5rem', 
            fontWeight: '600',
            fontFamily: "'Space Grotesk', 'Inter', sans-serif",
            color: '#1e293b',
            letterSpacing: '-0.025em'
          }}>
            {mode === 'login' ? 'Dobrodošli nazad!' : 'Pridružite se KvizHub-u!'}
          </h2>
          <p style={{ color: '#64748b', margin: 0 }}>
            {mode === 'login' ? 'Molimo prijavite se da biste nastavili.' : 'Kreirajte svoj račun da biste počeli.'}
          </p>
        </div>
        
        {error && (
          <div style={{ 
            padding: '0.75rem', 
            backgroundColor: '#fef2f2', 
            border: '1px solid #fecaca', 
            borderRadius: '0.5rem',
            color: '#dc2626',
            fontSize: '0.875rem',
            marginBottom: '1rem'
          }}>
            ❌ {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem', padding: '0 1rem' }}>
          <div>
            <label style={{ 
              display: 'block', 
              marginBottom: '0.5rem', 
              fontWeight: '500', 
              color: '#374151' 
            }}>
              Korisničko ime:
            </label>
            <input
              type="text"
              name="username"
              placeholder="Unesite korisničko ime"
              value={formData.username}
              onChange={handleChange}
              className="form-input"
              required
            />
          </div>

          {mode === 'register' && (
            <div>
              <label style={{ 
                display: 'block', 
                marginBottom: '0.5rem', 
                fontWeight: '500', 
                color: '#374151' 
              }}>
                Email:
              </label>
              <input
                type="email"
                name="email"
                placeholder="Unesite email adresu"
                value={formData.email}
                onChange={handleChange}
                className="form-input"
                required
              />
            </div>
          )}

          <div>
            <label style={{ 
              display: 'block', 
              marginBottom: '0.5rem', 
              fontWeight: '500', 
              color: '#374151' 
            }}>
              Lozinka:
            </label>
            <input
              type="password"
              name="password"
              placeholder="Unesite lozinku"
              value={formData.password}
              onChange={handleChange}
              className="form-input"
              required
            />
          </div>

          {mode === 'register' && (
            <div>
              <label style={{ 
                display: 'block', 
                marginBottom: '0.5rem', 
                fontWeight: '500', 
                color: '#374151' 
              }}>
                Potvrdite lozinku:
              </label>
              <input
                type="password"
                name="confirmPassword"
                placeholder="Potvrdite lozinku"
                value={formData.confirmPassword}
                onChange={handleChange}
                className="form-input"
                required
              />
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="btn btn-primary"
            style={{ 
              marginTop: '0.5rem',
              opacity: isLoading ? 0.7 : 1,
              cursor: isLoading ? 'not-allowed' : 'pointer'
            }}
          >
            {isLoading ? '🔄 Učitavam...' : (mode === 'login' ? '🚀 Prijavi se' : '✨ Kreiraj račun')}
          </button>
        </form>


        <div style={{ textAlign: 'center', marginTop: '1rem' }}>
          <button
            type="button"
            onClick={onToggleMode}
            style={{ 
              background: 'none', 
              border: 'none', 
              color: '#3b82f6', 
              cursor: 'pointer',
              fontSize: '0.875rem',
              textDecoration: 'underline'
            }}
          >
            {mode === 'login' ? "Nemate račun? Registrujte se" : "Već imate račun? Prijavite se"}
          </button>
        </div>
      </div>
    </div>
  );
};