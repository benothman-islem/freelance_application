'use client';

import Link from 'next/link';
import { 
  CheckCircle2, 
  Users, 
  Zap, 
  BarChart3, 
  Shield, 
  Headphones,
  ArrowRight,
  Building2,
  Globe,
  TrendingUp
} from 'lucide-react';

export default function EnterprisePage() {
  return (
    <div className="bg-white">
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-blue-600 to-blue-800 text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-5xl font-bold mb-6">Enterprise Solutions</h1>
          <p className="text-xl text-blue-100 mb-8 max-w-2xl mx-auto">
            Scale your team with vetted freelancers and streamline your workflow with dedicated support
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <button className="px-8 py-4 bg-white text-blue-600 rounded-lg font-semibold hover:bg-blue-50 transition-colors">
              Get Started
            </button>
            <button className="px-8 py-4 border-2 border-white text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors">
              Schedule Demo
            </button>
          </div>
        </div>
      </section>

      {/* Key Features */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-12 text-center">Why Choose FreelanceHub Enterprise</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              {
                icon: Users,
                title: 'Dedicated Account Manager',
                description: 'Get a dedicated account manager to help you find the right talent and manage projects'
              },
              {
                icon: Zap,
                title: 'Fast Onboarding',
                description: 'Get your team up and running in hours, not days. Streamlined process for enterprises'
              },
              {
                icon: BarChart3,
                title: 'Advanced Analytics',
                description: 'Track project progress, team performance, and ROI with detailed analytics dashboards'
              },
              {
                icon: Shield,
                title: 'Enterprise Security',
                description: 'SOC 2 certified with advanced security features, SSO, and data protection'
              },
              {
                icon: Headphones,
                title: '24/7 Support',
                description: 'Priority support from our enterprise support team available around the clock'
              },
              {
                icon: TrendingUp,
                title: 'Custom Workflows',
                description: 'Customize workflows and integrations to match your business processes'
              }
            ].map((feature, index) => {
              const Icon = feature.icon;
              return (
                <div key={index} className="bg-white p-8 rounded-lg border border-gray-200 hover:shadow-lg transition-shadow">
                  <Icon className="w-12 h-12 text-blue-600 mb-4" />
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">{feature.title}</h3>
                  <p className="text-gray-600">{feature.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Statistics */}
      <section className="bg-blue-50 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 text-center">
            {[
              { number: '500+', label: 'Enterprise Clients' },
              { number: '50K+', label: 'Verified Freelancers' },
              { number: '$2B+', label: 'Work Completed' },
              { number: '98%', label: 'Client Satisfaction' }
            ].map((stat, index) => (
              <div key={index}>
                <div className="text-4xl font-bold text-blue-600 mb-2">{stat.number}</div>
                <div className="text-gray-700">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Plans */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-12 text-center">Enterprise Plans</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                name: 'Growth',
                price: 'Custom',
                description: 'For small to medium teams',
                features: [
                  'Up to 10 concurrent projects',
                  'Dedicated account manager',
                  'Advanced reporting',
                  'Team collaboration tools',
                  'Priority support',
                  'Custom workflows'
                ]
              },
              {
                name: 'Professional',
                price: 'Custom',
                description: 'For established enterprises',
                features: [
                  'Unlimited projects',
                  'Dedicated account manager',
                  'Advanced analytics & insights',
                  'Custom integrations',
                  'SSO & advanced security',
                  '24/7 premium support',
                  'Training & onboarding',
                  'Custom SLA'
                ],
                featured: true
              },
              {
                name: 'Enterprise',
                price: 'Custom',
                description: 'For large organizations',
                features: [
                  'Everything in Professional',
                  'Dedicated technical team',
                  'Custom API access',
                  'White-label options',
                  'Advanced compliance tools',
                  'Dedicated security review',
                  'Executive reporting',
                  'Customized terms'
                ]
              }
            ].map((plan, index) => (
              <div 
                key={index} 
                className={`rounded-lg border-2 p-8 transition-all ${
                  plan.featured 
                    ? 'border-blue-600 bg-blue-50 shadow-lg scale-105' 
                    : 'border-gray-200 bg-white hover:shadow-lg'
                }`}
              >
                {plan.featured && (
                  <div className="text-center mb-4">
                    <span className="bg-blue-600 text-white px-4 py-1 rounded-full text-sm font-semibold">
                      Most Popular
                    </span>
                  </div>
                )}
                <h3 className="text-2xl font-bold text-gray-900 mb-2">{plan.name}</h3>
                <p className="text-gray-600 mb-4">{plan.description}</p>
                <div className="mb-6">
                  <span className="text-3xl font-bold text-gray-900">{plan.price}</span>
                  <p className="text-sm text-gray-600">Contact for details</p>
                </div>
                <button className={`w-full py-3 rounded-lg font-semibold mb-6 transition-colors ${
                  plan.featured
                    ? 'bg-blue-600 text-white hover:bg-blue-700'
                    : 'border border-gray-200 text-gray-900 hover:bg-gray-50'
                }`}>
                  Get Started
                </button>
                <ul className="space-y-4">
                  {plan.features.map((feature, i) => (
                    <li key={i} className="flex items-start space-x-3">
                      <CheckCircle2 className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                      <span className="text-gray-700">{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Use Cases */}
      <section className="bg-gray-50 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-12 text-center">How Enterprises Use FreelanceHub</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {[
              {
                title: 'Specialized Talent',
                description: 'Access specialized skills and expertise without hiring full-time employees. Scale your team up or down based on project needs.'
              },
              {
                title: 'Cost Efficiency',
                description: 'Reduce overhead costs by 40% on average. Pay only for work delivered while maintaining quality standards.'
              },
              {
                title: 'Global Talent Pool',
                description: 'Find the best talent from around the world. Access diverse perspectives and expertise 24/7.'
              },
              {
                title: 'Speed to Market',
                description: 'Launch projects faster with pre-vetted freelancers ready to work. Reduce project timelines by weeks.'
              }
            ].map((useCase, index) => (
              <div key={index} className="bg-white p-8 rounded-lg border border-gray-200">
                <h3 className="text-xl font-semibold text-gray-900 mb-3">{useCase.title}</h3>
                <p className="text-gray-600">{useCase.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-12 text-center">What Enterprise Clients Say</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                name: 'Sarah Chen',
                company: 'TechCorp Inc.',
                role: 'VP of Operations',
                quote: 'FreelanceHub Enterprise helped us scale our team without the overhead. We increased delivery by 60% while reducing costs.',
                avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Sarah'
              },
              {
                name: 'Marcus Williams',
                company: 'Global Design Studio',
                role: 'Creative Director',
                quote: 'The quality of freelancers and the dedicated support team made all the difference. We got the best talent when we needed it.',
                avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Marcus'
              },
              {
                name: 'Elena Rodriguez',
                company: 'FinanceFlow',
                role: 'CEO',
                quote: 'Enterprise security and compliance features gave us peace of mind. Perfect solution for regulated industries.',
                avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Elena'
              }
            ].map((testimonial, index) => (
              <div key={index} className="bg-white p-8 rounded-lg border border-gray-200 shadow-sm hover:shadow-lg transition-shadow">
                <div className="flex items-center space-x-4 mb-4">
                  <img 
                    src={testimonial.avatar} 
                    alt={testimonial.name}
                    className="w-12 h-12 rounded-full"
                  />
                  <div>
                    <h4 className="font-semibold text-gray-900">{testimonial.name}</h4>
                    <p className="text-sm text-gray-600">{testimonial.role}</p>
                    <p className="text-xs text-gray-500">{testimonial.company}</p>
                  </div>
                </div>
                <p className="text-gray-600 italic">"{testimonial.quote}"</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-gradient-to-r from-blue-600 to-blue-800 text-white py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl font-bold mb-6">Ready to Scale Your Team?</h2>
          <p className="text-xl text-blue-100 mb-8">
            Join hundreds of enterprises already using FreelanceHub to build their dream teams
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/"
              className="px-8 py-4 bg-white text-blue-600 rounded-lg font-semibold hover:bg-blue-50 transition-colors flex items-center space-x-2"
            >
              <span>Schedule a Demo</span>
              <ArrowRight className="w-5 h-5" />
            </Link>
            <a 
              href="mailto:enterprise@freelancehub.com"
              className="px-8 py-4 border-2 border-white text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors"
            >
              Contact Sales
            </a>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-12 text-center">Frequently Asked Questions</h2>
          
          <div className="space-y-6">
            {[
              {
                q: 'What makes FreelanceHub Enterprise different?',
                a: 'We provide dedicated support, advanced security, custom workflows, and flexible terms designed specifically for enterprise needs.'
              },
              {
                q: 'How long does onboarding take?',
                a: 'Most enterprises are fully onboarded within 2-4 weeks, with immediate access to freelancers while your account manager sets up custom workflows.'
              },
              {
                q: 'What kind of security do you offer?',
                a: 'We offer SOC 2 Type II compliance, SSO, advanced data encryption, and dedicated security reviews. All data is stored in secure, isolated environments.'
              },
              {
                q: 'Can we integrate with our existing tools?',
                a: 'Yes, we offer APIs and pre-built integrations with most major project management, accounting, and communication tools.'
              }
            ].map((faq, index) => (
              <div key={index} className="bg-white p-6 rounded-lg border border-gray-200">
                <h3 className="text-lg font-semibold text-gray-900 mb-2">{faq.q}</h3>
                <p className="text-gray-600">{faq.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
