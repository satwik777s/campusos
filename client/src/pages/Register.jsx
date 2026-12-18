import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import {
  UserPlus,
  User,
  Mail,
  Hash,
  BookOpen,
  Calendar,
  Lock,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import { getToken, registerUser, setToken } from '../api/authApi';
import AuthLayout from '../components/AuthLayout';

/**
 * Student registration page creating an account with 10 starter Aura Points.
 */
function Register() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    rollNumber: '',
    branch: 'CSE',
    year: '3-2',
    password: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (getToken()) {
    return <Navigate to="/" replace />;
  }

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const data = await registerUser(formData);
      setToken(data.token);
      navigate('/', { replace: true });
    } catch (err) {
      setError(
        err.response?.data?.message || 'Registration failed. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout title="Create your student account">
      {error && (
        <div className="mb-5 flex items-start gap-2 rounded-xl border border-rose-500/30 bg-rose-950/40 p-3 text-xs text-rose-200">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="name"
            className="mb-1.5 block text-xs font-medium text-slate-300"
          >
            Full Name
          </label>
          <div className="relative">
            <User className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <input
              id="name"
              name="name"
              type="text"
              required
              value={formData.name}
              onChange={handleChange}
              placeholder="Satwik Bora"
              className="w-full rounded-lg border border-[#1F2937] bg-[#0B0F19] py-2.5 pl-10 pr-3 text-sm text-slate-100 placeholder-slate-500 focus:border-[#6366F1] focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="email"
            className="mb-1.5 block text-xs font-medium text-slate-300"
          >
            Email Address
          </label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <input
              id="email"
              name="email"
              type="email"
              required
              value={formData.email}
              onChange={handleChange}
              placeholder="student@campus.edu"
              className="w-full rounded-lg border border-[#1F2937] bg-[#0B0F19] py-2.5 pl-10 pr-3 text-sm text-slate-100 placeholder-slate-500 focus:border-[#6366F1] focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="rollNumber"
            className="mb-1.5 block text-xs font-medium text-slate-300"
          >
            Roll Number
          </label>
          <div className="relative">
            <Hash className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <input
              id="rollNumber"
              name="rollNumber"
              type="text"
              required
              value={formData.rollNumber}
              onChange={handleChange}
              placeholder="246M1A0520"
              className="w-full rounded-lg border border-[#1F2937] bg-[#0B0F19] py-2.5 pl-10 pr-3 text-sm uppercase text-slate-100 placeholder-slate-500 focus:border-[#6366F1] focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label
              htmlFor="branch"
              className="mb-1.5 block text-xs font-medium text-slate-300"
            >
              Branch
            </label>
            <div className="relative">
              <BookOpen className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <input
                id="branch"
                name="branch"
                type="text"
                required
                value={formData.branch}
                onChange={handleChange}
                placeholder="CSE"
                className="w-full rounded-lg border border-[#1F2937] bg-[#0B0F19] py-2.5 pl-10 pr-3 text-sm text-slate-100 placeholder-slate-500 focus:border-[#6366F1] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="year"
              className="mb-1.5 block text-xs font-medium text-slate-300"
            >
              Year
            </label>
            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <input
                id="year"
                name="year"
                type="text"
                required
                value={formData.year}
                onChange={handleChange}
                placeholder="3-2"
                className="w-full rounded-lg border border-[#1F2937] bg-[#0B0F19] py-2.5 pl-10 pr-3 text-sm text-slate-100 placeholder-slate-500 focus:border-[#6366F1] focus:outline-none"
              />
            </div>
          </div>
        </div>

        <div>
          <label
            htmlFor="password"
            className="mb-1.5 block text-xs font-medium text-slate-300"
          >
            Password
          </label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <input
              id="password"
              name="password"
              type="password"
              required
              value={formData.password}
              onChange={handleChange}
              placeholder="Create a strong password"
              className="w-full rounded-lg border border-[#1F2937] bg-[#0B0F19] py-2.5 pl-10 pr-3 text-sm text-slate-100 placeholder-slate-500 focus:border-[#6366F1] focus:outline-none"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#6366F1] px-4 py-2.5 text-sm font-semibold text-white shadow-[0_0_20px_rgba(99,102,241,0.3)] transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Creating account...
            </>
          ) : (
            <>
              <UserPlus className="h-4 w-4" />
              Create Account
            </>
          )}
        </button>
      </form>

      <p className="mt-6 text-center text-xs text-slate-400">
        Already registered?{' '}
        <Link
          to="/login"
          className="font-medium text-indigo-400 hover:text-indigo-300"
        >
          Sign in
        </Link>
      </p>
    </AuthLayout>
  );
}

export default Register;
