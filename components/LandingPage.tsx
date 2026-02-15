import React from 'react';

interface LandingPageProps {
  onLogin: () => void;
  onRegister: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onLogin, onRegister }) => {
  return (
    <div className="font-sans text-slate-900 bg-white min-h-screen flex flex-col">
      {/* 1. Navigation Bar (Sticky top) */}
      <nav className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-gray-100 shadow-sm transition-all duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex-shrink-0 flex items-center gap-2 cursor-pointer" onClick={onLogin}>
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center text-white font-bold text-lg shadow-md">S</div>
              <span className="text-xl font-bold tracking-tight text-slate-900">
                SwiftPOS
              </span>
            </div>
            <div className="flex items-center space-x-6">
              <button 
                onClick={onLogin}
                className="text-gray-600 hover:text-primary font-medium text-sm hidden sm:block transition-colors"
              >
                Sign In
              </button>
              <button 
                onClick={onRegister}
                className="bg-primary hover:bg-blue-700 text-white px-5 py-2.5 rounded-full text-sm font-bold shadow-lg shadow-blue-500/20 transition-all hover:-translate-y-0.5 active:translate-y-0"
              >
                Get Started Free
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* 2. Hero Section */}
      <div className="relative overflow-hidden pt-16 pb-12 lg:pt-24 lg:pb-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          <div className="inline-block mb-4 px-4 py-1.5 rounded-full bg-blue-50 border border-blue-100 text-blue-700 text-xs font-bold uppercase tracking-wider">
            New: Multi-Tenant Cloud Architecture
          </div>
          <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight text-slate-900 mb-6 leading-tight">
            The Modern Register <br className="hidden md:block"/>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-blue-400">Built for Growth.</span>
          </h1>
          <p className="mt-6 max-w-2xl mx-auto text-xl text-gray-500 mb-10 leading-relaxed">
            Replace your clunky hardware. Manage inventory, staff, and sales from any device, anywhere. Setup takes less than 60 seconds.
          </p>
          <div className="flex justify-center gap-4 mb-20">
            <button 
              onClick={onRegister}
              className="bg-primary hover:bg-blue-700 text-white text-lg px-8 py-4 rounded-full font-bold shadow-xl shadow-blue-500/30 transition-all hover:-translate-y-1 active:translate-y-0"
            >
              Start Free Forever
            </button>
            <button 
              onClick={onLogin}
              className="bg-white hover:bg-gray-50 text-gray-700 border border-gray-200 text-lg px-8 py-4 rounded-full font-bold shadow-sm transition-all"
            >
              View Demo
            </button>
          </div>
          
          {/* High Fidelity UI Mockup */}
          <div className="relative mx-auto max-w-5xl">
            <div className="relative rounded-2xl bg-gray-900 p-2 shadow-2xl ring-1 ring-gray-900/10">
               {/* Browser UI Shell */}
               <div className="absolute top-0 left-0 right-0 h-8 bg-gray-800 rounded-t-xl flex items-center px-4 gap-2">
                  <div className="w-3 h-3 rounded-full bg-red-500"></div>
                  <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                  <div className="w-3 h-3 rounded-full bg-green-500"></div>
               </div>
               
               {/* App Content Mock */}
               <div className="bg-white rounded-lg mt-6 overflow-hidden aspect-[16/10] flex">
                  {/* Mock Sidebar */}
                  <div className="w-16 md:w-64 bg-gray-50 border-r border-gray-200 hidden md:flex flex-col p-4 gap-4">
                     <div className="h-8 w-32 bg-gray-200 rounded animate-pulse"></div>
                     <div className="h-4 w-20 bg-gray-200 rounded animate-pulse mt-4"></div>
                     <div className="space-y-2 mt-2">
                        <div className="h-10 w-full bg-blue-100 rounded-lg"></div>
                        <div className="h-10 w-full bg-white border border-gray-200 rounded-lg"></div>
                        <div className="h-10 w-full bg-white border border-gray-200 rounded-lg"></div>
                     </div>
                  </div>
                  
                  {/* Mock Main Content */}
                  <div className="flex-1 p-6 bg-gray-100 flex flex-col">
                     <div className="flex justify-between items-center mb-6">
                        <div className="h-8 w-48 bg-gray-200 rounded"></div>
                        <div className="h-10 w-10 rounded-full bg-primary/20"></div>
                     </div>
                     {/* Product Grid Mock */}
                     <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {[1,2,3,4,5,6,7,8].map(i => (
                           <div key={i} className="bg-white p-4 rounded-xl shadow-sm h-32 flex flex-col justify-between">
                              <div className="h-4 w-2/3 bg-gray-100 rounded"></div>
                              <div className="h-6 w-1/3 bg-gray-200 rounded self-end"></div>
                           </div>
                        ))}
                     </div>
                  </div>

                  {/* Mock Cart Panel */}
                  <div className="w-80 bg-white border-l border-gray-200 hidden lg:flex flex-col">
                     <div className="p-4 border-b border-gray-100 font-bold text-gray-800">Current Order</div>
                     <div className="flex-1 p-4 space-y-4">
                        <div className="flex justify-between"><div className="w-20 h-4 bg-gray-100 rounded"></div><div className="w-8 h-4 bg-gray-100 rounded"></div></div>
                        <div className="flex justify-between"><div className="w-24 h-4 bg-gray-100 rounded"></div><div className="w-8 h-4 bg-gray-100 rounded"></div></div>
                     </div>
                     <div className="p-6 bg-gray-50">
                        <div className="h-12 w-full bg-primary rounded-xl shadow-lg shadow-blue-500/30"></div>
                     </div>
                  </div>
               </div>
            </div>

            {/* Decorative background blobs */}
            <div className="absolute -top-12 -left-12 w-72 h-72 bg-blue-400 rounded-full mix-blend-multiply filter blur-3xl opacity-20 -z-10 animate-blob"></div>
            <div className="absolute -top-12 -right-12 w-72 h-72 bg-purple-400 rounded-full mix-blend-multiply filter blur-3xl opacity-20 -z-10 animate-blob animation-delay-2000"></div>
            <div className="absolute -bottom-32 left-32 w-72 h-72 bg-pink-400 rounded-full mix-blend-multiply filter blur-3xl opacity-20 -z-10 animate-blob animation-delay-4000"></div>
          </div>
        </div>
      </div>

      {/* 3. Social Proof */}
      <div className="bg-white py-10 border-y border-gray-100">
         <div className="max-w-7xl mx-auto px-4 text-center">
            <p className="text-sm font-semibold text-gray-500 uppercase tracking-widest mb-6">Trusted by 2,000+ Retailers</p>
            <div className="flex justify-center gap-12 grayscale opacity-50 flex-wrap">
               {/* Simple SVG Logos */}
               <div className="text-xl font-bold font-serif flex items-center gap-2"><div className="w-6 h-6 bg-gray-800 rounded-full"></div> CoffeeHouse</div>
               <div className="text-xl font-bold font-mono flex items-center gap-2"><div className="w-6 h-6 bg-gray-800 transform rotate-45"></div> URBANWEAR</div>
               <div className="text-xl font-black italic flex items-center gap-2"><div className="w-6 h-6 border-2 border-gray-800 rounded"></div> BURGER.CO</div>
               <div className="text-xl font-light tracking-[0.2em] flex items-center gap-2"><div className="w-6 h-6 bg-gray-800 rounded-t-full"></div> FRESH</div>
            </div>
         </div>
      </div>

      {/* 4. Feature Grid */}
      <div className="py-24 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-base text-primary font-semibold tracking-wide uppercase">Why SwiftPOS?</h2>
            <p className="mt-2 text-3xl leading-8 font-extrabold tracking-tight text-gray-900 sm:text-4xl">
              Everything you need to run your shop
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            {[
               { icon: "M13 10V3L4 14h7v7l9-11h-7z", title: "Instant Setup", desc: "No complex installations. Works in your browser instantly." },
               { icon: "M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z", title: "Mobile First", desc: "Designed for touch. Perfect for tablets and phones." },
               { icon: "M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z", title: "Secure & Cloud", desc: "Enterprise-grade security with automatic backups." }
            ].map((feature, i) => (
               <div key={i} className="bg-white p-8 rounded-2xl shadow-sm hover:shadow-lg transition-all duration-300 group">
                  <div className="w-14 h-14 bg-blue-50 text-primary rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                     <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d={feature.icon}></path></svg>
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-3">{feature.title}</h3>
                  <p className="text-gray-500 leading-relaxed">{feature.desc}</p>
               </div>
            ))}
          </div>
        </div>
      </div>

      {/* 5. Pricing CTA */}
      <div className="py-20 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-extrabold text-gray-900 mb-8">
            Start for free. Grow without limits.
          </h2>
          <div className="bg-slate-900 rounded-3xl p-8 md:p-12 shadow-2xl flex flex-col md:flex-row items-center justify-between gap-8">
             <div className="text-left text-white">
                <div className="text-4xl font-bold mb-2">Free Forever</div>
                <p className="text-gray-300">No credit card required. No hidden fees.</p>
                <ul className="mt-4 space-y-2 text-sm text-gray-400">
                   <li className="flex items-center gap-2"><span className="text-green-400">✓</span> Unlimited Transactions</li>
                   <li className="flex items-center gap-2"><span className="text-green-400">✓</span> Unlimited Products</li>
                   <li className="flex items-center gap-2"><span className="text-green-400">✓</span> Multi-user Access</li>
                </ul>
             </div>
             <button 
                onClick={onRegister}
                className="w-full md:w-auto bg-white text-slate-900 px-8 py-4 rounded-xl font-bold hover:bg-gray-100 transition-colors shadow-lg whitespace-nowrap"
             >
                Create Free Account
             </button>
          </div>
        </div>
      </div>

      {/* 6. Footer */}
      <footer className="bg-white py-12 border-t border-gray-100 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="text-center md:text-left">
            <span className="text-xl font-bold text-slate-900 block mb-1">SwiftPOS</span>
            <span className="text-sm text-gray-400">Engineered for speed.</span>
          </div>
          <div className="flex gap-8">
            <button onClick={onLogin} className="text-gray-500 hover:text-gray-900 text-sm font-medium transition-colors">Login</button>
            <button onClick={onRegister} className="text-gray-500 hover:text-gray-900 text-sm font-medium transition-colors">Register</button>
            <a href="#" className="text-gray-500 hover:text-gray-900 text-sm font-medium transition-colors">Support</a>
          </div>
          <div className="text-xs text-gray-400">
             &copy; 2024 SwiftPOS Inc.
          </div>
        </div>
      </footer>
    </div>
  );
};