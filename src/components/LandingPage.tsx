'use client';

import { useState } from 'react';
import { SignInButton, SignUpButton } from '@clerk/nextjs';

export default function LandingPage() {
  const [hoveredFeature, setHoveredFeature] = useState<number | null>(null);

  const features = [
    {
      icon: '🤖',
      title: 'AI-Powered Recommendations',
      description: 'Get personalized anime suggestions based on your unique taste and viewing history.',
      color: 'rgb(147, 51, 234)'
    },
    {
      icon: '📚',
      title: 'Smart Watchlist Management',
      description: 'Organize your anime with intelligent categorization and progress tracking.',
      color: 'rgb(219, 39, 119)'
    },
    {
      icon: '🔥',
      title: 'Trending & Popular',
      description: 'Stay updated with the hottest anime everyone is talking about.',
      color: 'rgb(251, 146, 60)'
    },
    {
      icon: '📺',
      title: 'Currently Airing',
      description: 'Never miss an episode with our real-time airing schedule.',
      color: 'rgb(59, 130, 246)'
    },
    {
      icon: '⭐',
      title: 'Rate & Review',
      description: 'Share your thoughts and discover what the community loves.',
      color: 'rgb(34, 197, 94)'
    },
    {
      icon: '🎯',
      title: 'Advanced Search',
      description: 'Find exactly what you want with powerful filtering and search tools.',
      color: 'rgb(168, 85, 247)'
    }
  ];

  const stats = [
    { number: '10,000+', label: 'Anime Titles', icon: '🎭' },
    { number: '50,000+', label: 'Happy Users', icon: '👥' },
    { number: '1M+', label: 'Recommendations', icon: '🎯' },
    { number: '99.9%', label: 'Uptime', icon: '⚡' }
  ];

  return (
    <div style={{ 
      minHeight: '100vh', 
      position: 'relative', 
      overflow: 'hidden',
      background: 'linear-gradient(135deg, rgb(17, 24, 39) 0%, rgb(55, 48, 163, 0.3) 50%, rgb(219, 39, 119, 0.3) 100%)'
    }}>
      {/* Animated Background */}
      <div style={{
        position: 'fixed',
        inset: 0,
        zIndex: 0,
        backgroundImage: `
          radial-gradient(2px 2px at 20px 30px, rgba(255, 107, 157, 0.3), transparent),
          radial-gradient(2px 2px at 40px 70px, rgba(120, 119, 198, 0.3), transparent),
          radial-gradient(1px 1px at 90px 40px, rgba(255, 107, 157, 0.2), transparent),
          radial-gradient(1px 1px at 130px 80px, rgba(120, 119, 198, 0.2), transparent)
        `,
        backgroundRepeat: 'repeat',
        backgroundSize: '150px 150px',
        animation: 'float 20s linear infinite'
      }} />

      {/* Navigation Header */}
      <nav style={{
        position: 'relative',
        zIndex: 20,
        padding: '20px 40px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        background: 'rgba(17, 24, 39, 0.8)',
        backdropFilter: 'blur(10px)',
        borderBottom: '1px solid rgba(255, 255, 255, 0.1)'
      }}>
        {/* Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{
            width: '40px',
            height: '40px',
            borderRadius: '10px',
            background: 'linear-gradient(135deg, rgb(219, 39, 119), rgb(147, 51, 234))',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '20px',
            boxShadow: '0 4px 12px rgba(219, 39, 119, 0.3)'
          }}>
            ⭐
          </div>
          <h1 style={{
            fontSize: '24px',
            fontWeight: '800',
            background: 'linear-gradient(135deg, white, rgb(196, 181, 253))',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            fontFamily: 'Orbitron, sans-serif'
          }}>
            AnimeVerse
          </h1>
        </div>

        {/* Auth Buttons */}
        <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
          <SignInButton mode="modal">
            <button style={{
              padding: '12px 24px',
              background: 'transparent',
              color: 'white',
              border: '2px solid rgba(147, 51, 234, 0.5)',
              borderRadius: '25px',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: '600',
              transition: 'all 0.3s ease'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = 'rgba(147, 51, 234, 0.1)';
              e.currentTarget.style.borderColor = 'rgb(147, 51, 234)';
              e.currentTarget.style.transform = 'translateY(-2px)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'transparent';
              e.currentTarget.style.borderColor = 'rgba(147, 51, 234, 0.5)';
              e.currentTarget.style.transform = 'translateY(0)';
            }}>
              Sign In
            </button>
          </SignInButton>

          <SignUpButton mode="modal">
            <button style={{
              padding: '12px 24px',
              background: 'linear-gradient(135deg, rgb(147, 51, 234), rgb(219, 39, 119))',
              color: 'white',
              border: 'none',
              borderRadius: '25px',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: '600',
              transition: 'all 0.3s ease',
              boxShadow: '0 4px 15px rgba(147, 51, 234, 0.4)'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-3px) scale(1.05)';
              e.currentTarget.style.boxShadow = '0 8px 25px rgba(147, 51, 234, 0.6)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0) scale(1)';
              e.currentTarget.style.boxShadow = '0 4px 15px rgba(147, 51, 234, 0.4)';
            }}>
              Get Started Free
            </button>
          </SignUpButton>
        </div>
      </nav>

      {/* Main Content */}
      <div style={{ position: 'relative', zIndex: 10 }}>
        {/* Hero Section */}
        <section style={{ 
          textAlign: 'center', 
          padding: '120px 40px 80px',
          maxWidth: '1200px',
          margin: '0 auto'
        }}>
          <div style={{
            animation: 'slideInUp 0.8s ease-out'
          }}>
            <h1 style={{
              fontSize: 'clamp(48px, 8vw, 120px)',
              fontWeight: '900',
              marginBottom: '32px',
              lineHeight: '1.1',
              color: 'white',
              textShadow: '0 4px 20px rgba(0, 0, 0, 0.3)'
            }}>
              Discover Your Next
              <br />
              <span style={{
                background: 'linear-gradient(135deg, rgb(251, 146, 60), rgb(147, 51, 234), rgb(59, 130, 246))',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                animation: 'gradient-shift 4s ease-in-out infinite'
              }}>
                Favorite Anime
              </span>
            </h1>

            <p style={{
              fontSize: 'clamp(18px, 2.5vw, 28px)',
              color: 'rgb(209, 213, 219)',
              marginBottom: '48px',
              maxWidth: '800px',
              margin: '0 auto 48px auto',
              lineHeight: '1.6',
              fontWeight: '500'
            }}>
              Join the ultimate anime community with 
              <span style={{
                background: 'linear-gradient(135deg, rgb(251, 146, 60), rgb(147, 51, 234))',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                fontWeight: '700'
              }}> AI-powered recommendations</span>, 
              smart watchlist management, and personalized discovery.
            </p>

            <div style={{ display: 'flex', gap: '20px', justifyContent: 'center', flexWrap: 'wrap' }}>
              <SignUpButton mode="modal">
                <button style={{
                  padding: '20px 40px',
                  background: 'linear-gradient(135deg, rgb(147, 51, 234), rgb(219, 39, 119))',
                  color: 'white',
                  border: 'none',
                  borderRadius: '30px',
                  cursor: 'pointer',
                  fontSize: '18px',
                  fontWeight: '700',
                  transition: 'all 0.3s ease',
                  boxShadow: '0 10px 30px rgba(147, 51, 234, 0.4)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-4px) scale(1.05)';
                  e.currentTarget.style.boxShadow = '0 15px 40px rgba(147, 51, 234, 0.6)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0) scale(1)';
                  e.currentTarget.style.boxShadow = '0 10px 30px rgba(147, 51, 234, 0.4)';
                }}>
                  🚀 Start Your Journey
                </button>
              </SignUpButton>

              <button style={{
                padding: '20px 40px',
                background: 'rgba(255, 255, 255, 0.1)',
                color: 'white',
                border: '2px solid rgba(255, 255, 255, 0.2)',
                borderRadius: '30px',
                cursor: 'pointer',
                fontSize: '18px',
                fontWeight: '600',
                transition: 'all 0.3s ease',
                backdropFilter: 'blur(10px)',
                display: 'flex',
                alignItems: 'center',
                gap: '12px'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = 'rgba(255, 255, 255, 0.2)';
                e.currentTarget.style.transform = 'translateY(-2px)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'rgba(255, 255, 255, 0.1)';
                e.currentTarget.style.transform = 'translateY(0)';
              }}>
                📺 Watch Demo
              </button>
            </div>
          </div>
        </section>

        {/* Stats Section */}
        <section style={{ 
          padding: '60px 40px',
          background: 'rgba(17, 24, 39, 0.6)',
          backdropFilter: 'blur(20px)',
          borderTop: '1px solid rgba(255, 255, 255, 0.1)',
          borderBottom: '1px solid rgba(255, 255, 255, 0.1)'
        }}>
          <div style={{ 
            maxWidth: '1200px', 
            margin: '0 auto',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
            gap: '40px'
          }}>
            {stats.map((stat, index) => (
              <div key={index} style={{
                textAlign: 'center',
                animation: `fadeIn 0.8s ease-out ${index * 0.2}s both`
              }}>
                <div style={{ fontSize: '48px', marginBottom: '12px' }}>{stat.icon}</div>
                <div style={{
                  fontSize: '36px',
                  fontWeight: '800',
                  color: 'white',
                  marginBottom: '8px'
                }}>
                  {stat.number}
                </div>
                <div style={{
                  fontSize: '16px',
                  color: 'rgb(156, 163, 175)',
                  fontWeight: '500'
                }}>
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Features Section */}
        <section style={{ padding: '100px 40px', maxWidth: '1200px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '80px' }}>
            <h2 style={{
              fontSize: 'clamp(36px, 6vw, 64px)',
              fontWeight: '800',
              marginBottom: '24px',
              background: 'linear-gradient(135deg, white, rgb(196, 181, 253))',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent'
            }}>
              Why Choose AnimeVerse?
            </h2>
            <p style={{
              fontSize: '20px',
              color: 'rgb(156, 163, 175)',
              maxWidth: '600px',
              margin: '0 auto',
              lineHeight: '1.6'
            }}>
              Experience anime discovery like never before with our cutting-edge features
            </p>
          </div>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))',
            gap: '32px'
          }}>
            {features.map((feature, index) => (
              <div
                key={index}
                style={{
                  background: hoveredFeature === index 
                    ? 'rgba(255, 255, 255, 0.08)' 
                    : 'rgba(255, 255, 255, 0.03)',
                  backdropFilter: 'blur(20px)',
                  border: `1px solid ${hoveredFeature === index ? feature.color : 'rgba(255, 255, 255, 0.1)'}`,
                  borderRadius: '20px',
                  padding: '32px',
                  transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
                  cursor: 'pointer',
                  transform: hoveredFeature === index ? 'translateY(-8px) scale(1.02)' : 'translateY(0) scale(1)',
                  boxShadow: hoveredFeature === index 
                    ? `0 20px 40px ${feature.color}40` 
                    : '0 4px 20px rgba(0, 0, 0, 0.1)',
                  animation: `fadeIn 0.8s ease-out ${index * 0.1}s both`
                }}
                onMouseEnter={() => setHoveredFeature(index)}
                onMouseLeave={() => setHoveredFeature(null)}
              >
                <div style={{
                  fontSize: '48px',
                  marginBottom: '20px',
                  transform: hoveredFeature === index ? 'scale(1.2) rotate(10deg)' : 'scale(1) rotate(0deg)',
                  transition: 'all 0.3s ease'
                }}>
                  {feature.icon}
                </div>
                <h3 style={{
                  fontSize: '24px',
                  fontWeight: '700',
                  color: 'white',
                  marginBottom: '16px'
                }}>
                  {feature.title}
                </h3>
                <p style={{
                  fontSize: '16px',
                  color: 'rgb(156, 163, 175)',
                  lineHeight: '1.6'
                }}>
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* CTA Section */}
        <section style={{
          padding: '100px 40px',
          background: 'linear-gradient(135deg, rgba(147, 51, 234, 0.1), rgba(219, 39, 119, 0.1))',
          borderTop: '1px solid rgba(255, 255, 255, 0.1)',
          textAlign: 'center'
        }}>
          <div style={{ maxWidth: '800px', margin: '0 auto' }}>
            <h2 style={{
              fontSize: 'clamp(36px, 6vw, 56px)',
              fontWeight: '800',
              marginBottom: '24px',
              color: 'white'
            }}>
              Ready to Dive In?
            </h2>
            <p style={{
              fontSize: '20px',
              color: 'rgb(209, 213, 219)',
              marginBottom: '48px',
              lineHeight: '1.6'
            }}>
              Join thousands of anime fans and start your personalized journey today. 
              It&apos;s completely free to get started!
            </p>
            
            <SignUpButton mode="modal">
              <button style={{
                padding: '24px 48px',
                background: 'linear-gradient(135deg, rgb(147, 51, 234), rgb(219, 39, 119))',
                color: 'white',
                border: 'none',
                borderRadius: '35px',
                cursor: 'pointer',
                fontSize: '20px',
                fontWeight: '700',
                transition: 'all 0.3s ease',
                boxShadow: '0 15px 35px rgba(147, 51, 234, 0.4)',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '16px'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-4px) scale(1.05)';
                e.currentTarget.style.boxShadow = '0 20px 50px rgba(147, 51, 234, 0.6)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0) scale(1)';
                e.currentTarget.style.boxShadow = '0 15px 35px rgba(147, 51, 234, 0.4)';
              }}>
                🌟 Create Free Account
              </button>
            </SignUpButton>

            <p style={{
              fontSize: '14px',
              color: 'rgb(107, 114, 128)',
              marginTop: '24px'
            }}>
              No credit card required • Free forever • Join 50,000+ users
            </p>
          </div>
        </section>
      </div>

      <style jsx>{`
        @keyframes slideInUp {
          0% {
            opacity: 0;
            transform: translateY(30px);
          }
          100% {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes fadeIn {
          0% {
            opacity: 0;
            transform: translateY(20px);
          }
          100% {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes gradient-shift {
          0%, 100% {
            background-position: 0% 50%;
          }
          50% {
            background-position: 100% 50%;
          }
        }

        @keyframes float {
          0% {
            transform: translate(0, 0);
          }
          100% {
            transform: translate(-150px, -150px);
          }
        }
      `}</style>
    </div>
  );
}