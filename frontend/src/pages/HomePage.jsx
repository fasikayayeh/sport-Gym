import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  Dumbbell,
  Heart,
  Users,
  Zap,
  Award,
  ArrowRight,
  CheckCircle2,
  Phone,
  Mail,
  MapPin,
  Star,
  Flame,
  Target,
} from 'lucide-react';
import { trainerAPI, membershipAPI } from '../services/api';

const HomePage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [trainers, setTrainers] = useState([]);
  const [memberships, setMemberships] = useState([]);
  const [showSuccessMessage, setShowSuccessMessage] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if user just registered (success message)
    const registrationSuccess = sessionStorage.getItem('registrationSuccess');
    if (registrationSuccess) {
      setShowSuccessMessage(true);
      sessionStorage.removeItem('registrationSuccess');
      // Auto-hide success message after 5 seconds
      setTimeout(() => setShowSuccessMessage(false), 5000);
    }

    // Fetch trainers and memberships
    const fetchData = async () => {
      try {
        const [trainersRes, membershipsRes] = await Promise.all([
          trainerAPI.getAll(),
          membershipAPI.getAll(),
        ]);

        if (trainersRes.success) {
          setTrainers(trainersRes.data.slice(0, 3)); // Show first 3 trainers
        }
        if (membershipsRes.success) {
          setMemberships(membershipsRes.data);
        }
      } catch (err) {
        console.error('Error fetching data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  return (
    <div className="min-h-screen bg-slate-900 dark:bg-slate-950 text-white overflow-hidden">
      {/* Success Message */}
      {showSuccessMessage && (
        <div className="fixed top-0 left-0 right-0 z-50 bg-green-500/90 backdrop-blur-md p-4 text-center">
          <div className="flex items-center justify-center gap-2 max-w-4xl mx-auto">
            <CheckCircle2 className="h-5 w-5" />
            <p className="font-semibold">
              Welcome! Your account has been created successfully. Explore our services or go to your dashboard.
            </p>
          </div>
        </div>
      )}

      {/* Navigation Bar */}
      <nav className="fixed top-0 left-0 right-0 z-40 bg-slate-900/80 backdrop-blur-xl border-b border-slate-700/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-brand-400 to-brand-600 text-white shadow-lg">
              <Dumbbell className="h-6 w-6" />
            </div>
            <span className="text-xl font-bold">Smart Sports Gym</span>
          </div>

          <div className="flex items-center gap-4">
            {user ? (
              <>
                <span className="text-sm text-slate-300">Welcome, {user.name}!</span>
                <button
                  onClick={() => {
                    if (user.role === 'admin') navigate('/admin-dashboard');
                    else if (user.role === 'trainer') navigate('/trainer-dashboard');
                    else navigate('/member-dashboard');
                  }}
                  className="rounded-lg bg-brand-500 hover:bg-brand-600 px-4 py-2 text-sm font-semibold transition-colors"
                >
                  Go to Dashboard
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={() => navigate('/login')}
                  className="rounded-lg px-4 py-2 text-sm font-semibold text-brand-400 hover:text-brand-300 transition-colors"
                >
                  Sign In
                </button>
                <button
                  onClick={() => navigate('/register')}
                  className="rounded-lg bg-brand-500 hover:bg-brand-600 px-4 py-2 text-sm font-semibold transition-colors"
                >
                  Sign Up
                </button>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 rounded-full bg-brand-500/10 border border-brand-500/20 px-4 py-2 mb-8">
            <Zap className="h-4 w-4 text-brand-400" />
            <span className="text-xs font-semibold text-brand-300">Transform Your Fitness Journey</span>
          </div>

          <h1 className="text-5xl sm:text-6xl font-bold mb-6 bg-gradient-to-r from-brand-200 via-brand-100 to-accent-200 bg-clip-text text-transparent">
            Your Personal Fitness Revolution Starts Here
          </h1>

          <p className="text-xl text-slate-300 mb-8 max-w-2xl mx-auto">
            Join Smart Sports Gym and experience personalized training, advanced tracking, and a supportive community dedicated to your fitness goals.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            {!user && (
              <>
                <button
                  onClick={() => navigate('/register')}
                  className="rounded-xl bg-gradient-to-r from-brand-500 to-brand-600 hover:from-brand-600 hover:to-brand-700 px-8 py-4 text-lg font-bold shadow-lg shadow-brand-500/30 transition-all duration-200 flex items-center justify-center gap-2"
                >
                  Start Free Trial
                  <ArrowRight className="h-5 w-5" />
                </button>
                <button
                  onClick={() => navigate('/login')}
                  className="rounded-xl border border-slate-600 hover:border-slate-500 px-8 py-4 text-lg font-bold transition-colors"
                >
                  Sign In
                </button>
              </>
            )}
          </div>
        </div>

        {/* Background decorations */}
        <div className="absolute top-20 left-10 h-72 w-72 bg-brand-500/10 rounded-full blur-3xl -z-10"></div>
        <div className="absolute bottom-0 right-10 h-72 w-72 bg-accent-500/10 rounded-full blur-3xl -z-10"></div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-slate-800/30">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-4xl font-bold text-center mb-16">Why Choose Us?</h2>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: Target,
                title: 'Personalized Plans',
                description: 'Custom workout and diet plans tailored to your goals and fitness level',
              },
              {
                icon: Users,
                title: 'Expert Trainers',
                description: 'Work with certified trainers who provide guidance and motivation',
              },
              {
                icon: Heart,
                title: 'Health Tracking',
                description: 'Monitor your progress with detailed analytics and achievements',
              },
              {
                icon: Flame,
                title: 'Community Support',
                description: 'Connect with like-minded fitness enthusiasts and stay motivated',
              },
              {
                icon: Award,
                title: 'Proven Results',
                description: 'Join thousands of members who have achieved their fitness goals',
              },
              {
                icon: Zap,
                title: 'Smart Technology',
                description: 'Use our AI-powered tools to optimize your training and nutrition',
              },
            ].map((feature, idx) => (
              <div
                key={idx}
                className="rounded-2xl bg-gradient-to-br from-slate-800/50 to-slate-700/20 border border-slate-700/50 p-8 hover:border-brand-500/30 transition-colors"
              >
                <feature.icon className="h-12 w-12 text-brand-400 mb-4" />
                <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
                <p className="text-slate-300">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Membership Plans Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-4xl font-bold text-center mb-4">Flexible Membership Plans</h2>
          <p className="text-center text-slate-300 mb-16 max-w-2xl mx-auto">
            Choose the perfect plan that fits your fitness goals and budget
          </p>

          {loading ? (
            <div className="flex justify-center">
              <div className="h-12 w-12 animate-spin rounded-full border-4 border-brand-500 border-t-transparent"></div>
            </div>
          ) : memberships.length > 0 ? (
            <div className="grid md:grid-cols-3 gap-8">
              {memberships.map((plan) => (
                <div
                  key={plan._id}
                  className={`rounded-2xl border p-8 transition-all duration-200 ${
                    plan.isPopular
                      ? 'bg-gradient-to-br from-brand-900/50 to-brand-800/30 border-brand-500/50 shadow-xl shadow-brand-500/20 transform scale-105'
                      : 'bg-slate-800/50 border-slate-700/50 hover:border-slate-600'
                  }`}
                >
                  {plan.isPopular && (
                    <div className="inline-flex items-center gap-1.5 rounded-full bg-brand-500/20 border border-brand-500/30 px-3 py-1 mb-4">
                      <Star className="h-3.5 w-3.5 text-brand-400" />
                      <span className="text-xs font-bold text-brand-300">Most Popular</span>
                    </div>
                  )}

                  <h3 className="text-2xl font-bold mb-2">{plan.name}</h3>
                  <p className="text-slate-300 mb-6">{plan.description}</p>

                  <div className="mb-6">
                    <span className="text-4xl font-bold">${plan.price}</span>
                    <span className="text-slate-400 ml-2">/{plan.durationMonths} months</span>
                  </div>

                  <ul className="space-y-4 mb-8">
                    {[
                      `${plan.maxSessions || 'Unlimited'} sessions per week`,
                      'Access to all equipment',
                      'Trainer support',
                      'Personalized programs',
                      'Progress tracking',
                    ].map((feature, idx) => (
                      <li key={idx} className="flex items-center gap-3">
                        <CheckCircle2 className="h-5 w-5 text-brand-400 shrink-0" />
                        <span className="text-slate-200">{feature}</span>
                      </li>
                    ))}
                  </ul>

                  <button
                    onClick={() => navigate(user ? '/member-dashboard' : '/register')}
                    className={`w-full rounded-xl py-3 font-semibold transition-all duration-200 ${
                      plan.isPopular
                        ? 'bg-brand-500 hover:bg-brand-600 text-white shadow-lg shadow-brand-500/30'
                        : 'bg-slate-700 hover:bg-slate-600 text-white'
                    }`}
                  >
                    {user ? 'View Details' : 'Get Started'}
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-center text-slate-300">Loading membership plans...</p>
          )}
        </div>
      </section>

      {/* Trainers Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-slate-800/30">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-4xl font-bold text-center mb-4">Meet Our Expert Trainers</h2>
          <p className="text-center text-slate-300 mb-16 max-w-2xl mx-auto">
            Our certified trainers are dedicated to helping you reach your fitness goals
          </p>

          {loading ? (
            <div className="flex justify-center">
              <div className="h-12 w-12 animate-spin rounded-full border-4 border-brand-500 border-t-transparent"></div>
            </div>
          ) : trainers.length > 0 ? (
            <div className="grid md:grid-cols-3 gap-8">
              {trainers.map((trainer) => (
                <div
                  key={trainer._id}
                  className="rounded-2xl bg-slate-800/50 border border-slate-700/50 overflow-hidden hover:border-brand-500/30 transition-all duration-200 group"
                >
                  <div className="aspect-square bg-gradient-to-br from-brand-600 to-brand-800 flex items-center justify-center group-hover:scale-105 transition-transform duration-300">
                    <Users className="h-24 w-24 text-brand-200 opacity-20" />
                  </div>
                  <div className="p-6">
                    <h3 className="text-xl font-bold mb-2">{trainer.name}</h3>
                    <p className="text-brand-400 text-sm mb-3 font-semibold">{trainer.specialization || 'Fitness Expert'}</p>
                    <p className="text-slate-300 text-sm mb-4">{trainer.bio || 'Dedicated to your fitness journey'}</p>
                    <div className="flex items-center gap-2 text-yellow-400 text-sm font-semibold">
                      <Star className="h-4 w-4 fill-current" />
                      {trainer.rating || 4.8}/5 ({trainer.reviewCount || 120} reviews)
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-center text-slate-300">Loading trainers...</p>
          )}

          <div className="text-center mt-12">
            <button
              onClick={() => navigate(user ? '/trainers' : '/register')}
              className="rounded-xl bg-brand-500 hover:bg-brand-600 px-8 py-3 font-semibold transition-colors inline-flex items-center gap-2"
            >
              {user ? 'View All Trainers' : 'Join to Connect with Trainers'}
              <ArrowRight className="h-5 w-5" />
            </button>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-4xl font-bold text-center mb-16">Get In Touch</h2>

          <div className="grid md:grid-cols-3 gap-8 mb-16">
            {[
              {
                icon: Phone,
                title: 'Call Us',
                content: '+1 (555) 123-4567',
              },
              {
                icon: Mail,
                title: 'Email Us',
                content: 'info@smartgyms.com',
              },
              {
                icon: MapPin,
                title: 'Visit Us',
                content: '123 Fitness Avenue, Gym City, GC 12345',
              },
            ].map((contact, idx) => (
              <div
                key={idx}
                className="rounded-2xl bg-slate-800/50 border border-slate-700/50 p-8 text-center hover:border-brand-500/30 transition-colors"
              >
                <contact.icon className="h-12 w-12 text-brand-400 mx-auto mb-4" />
                <h3 className="text-lg font-bold mb-2">{contact.title}</h3>
                <p className="text-slate-300">{contact.content}</p>
              </div>
            ))}
          </div>

          {/* CTA Section */}
          {!user && (
            <div className="rounded-2xl bg-gradient-to-r from-brand-900/50 to-accent-900/50 border border-brand-500/30 p-12 text-center">
              <h3 className="text-3xl font-bold mb-4">Ready to Start Your Journey?</h3>
              <p className="text-slate-200 mb-8 max-w-xl mx-auto">
                Join thousands of members who have transformed their lives with Smart Sports Gym. Start your free trial today!
              </p>
              <button
                onClick={() => navigate('/register')}
                className="rounded-xl bg-brand-500 hover:bg-brand-600 px-8 py-4 text-lg font-bold shadow-lg shadow-brand-500/30 transition-all duration-200 inline-flex items-center gap-2"
              >
                Create Your Account Now
                <ArrowRight className="h-5 w-5" />
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-700/30 bg-slate-900/50 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div>
              <h4 className="font-bold mb-4">Smart Sports Gym</h4>
              <p className="text-sm text-slate-400">Your partner in fitness excellence</p>
            </div>
            <div>
              <h4 className="font-bold mb-4">Quick Links</h4>
              <ul className="space-y-2 text-sm text-slate-400">
                <li><a href="#" className="hover:text-brand-400 transition-colors">Home</a></li>
                <li><a href="#" className="hover:text-brand-400 transition-colors">Memberships</a></li>
                <li><a href="#" className="hover:text-brand-400 transition-colors">Trainers</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold mb-4">Support</h4>
              <ul className="space-y-2 text-sm text-slate-400">
                <li><a href="#" className="hover:text-brand-400 transition-colors">Contact</a></li>
                <li><a href="#" className="hover:text-brand-400 transition-colors">FAQ</a></li>
                <li><a href="#" className="hover:text-brand-400 transition-colors">Privacy</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold mb-4">Follow Us</h4>
              <ul className="space-y-2 text-sm text-slate-400">
                <li><a href="#" className="hover:text-brand-400 transition-colors">Facebook</a></li>
                <li><a href="#" className="hover:text-brand-400 transition-colors">Instagram</a></li>
                <li><a href="#" className="hover:text-brand-400 transition-colors">Twitter</a></li>
              </ul>
            </div>
          </div>

          <div className="border-t border-slate-700/30 pt-8 text-center text-sm text-slate-400">
            <p>&copy; 2024 Smart Sports Gym. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default HomePage;
