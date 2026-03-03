import { ImageWithFallback } from './components/figma/ImageWithFallback';
import { useState } from 'react';
import { Eye, EyeOff, X, GraduationCap, BookOpen } from 'lucide-react';
import { StudentQuiz } from './components/StudentQuiz';
import { StudentDashboard } from './components/StudentDashboard';
import { TeacherDashboard } from './components/TeacherDashboard';
import { ACTLogo } from './components/ACTLogo';

interface Club {
  id: string;
  name: string;
  type: string;
  description: string;
  teacher: string;
  members: number;
}

interface Announcement {
  id: string;
  clubId: string;
  clubName: string;
  message: string;
  date: string;
}

interface ChatMessage {
  id: string;
  clubId: string;
  sender: string;
  message: string;
  timestamp: string;
}

interface JoinRequest {
  id: string;
  clubId: string;
  clubName: string;
  studentName: string;
  status: 'pending' | 'approved' | 'rejected';
  teacher: string;
}

interface User {
  firstName: string;
  lastName: string;
  password: string;
  userType: 'student' | 'teacher';
}

type AppState = 
  | { view: 'landing' }
  | { view: 'student-quiz' }
  | { view: 'student-dashboard'; interests: string[]; username: string }
  | { view: 'teacher-dashboard'; teacherName: string };

export default function App() {
  const [appState, setAppState] = useState<AppState>({ view: 'landing' });
  const [showModal, setShowModal] = useState(false);
  const [isSignUp, setIsSignUp] = useState(false);
  const [userType, setUserType] = useState<'student' | 'teacher' | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [password, setPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [users, setUsers] = useState<User[]>([]);

  // Shared data
  const [clubs, setClubs] = useState<Club[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [joinRequests, setJoinRequests] = useState<JoinRequest[]>([]);

  const handleCardClick = (type: 'student' | 'teacher') => {
    setUserType(type);
    setIsSignUp(false);
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setIsSignUp(false);
    setShowPassword(false);
    setFirstName('');
    setLastName('');
    setPassword('');
    setErrorMessage('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (isSignUp) {
      // Sign up logic
      const existingUser = users.find(
        u => u.firstName === firstName && u.lastName === lastName && u.userType === userType
      );
      
      if (existingUser) {
        setErrorMessage('User already exists. Please login instead.');
        return;
      }

      const newUser: User = {
        firstName,
        lastName,
        password,
        userType: userType!
      };
      
      setUsers([...users, newUser]);
      setErrorMessage('');
      
      // After successful sign up, proceed to dashboard
      const fullName = `${firstName} ${lastName}`;
      if (userType === 'student') {
        (window as any).tempUsername = fullName;
        setAppState({ view: 'student-quiz' });
      } else if (userType === 'teacher') {
        setAppState({ view: 'teacher-dashboard', teacherName: fullName });
      }
      
      setShowModal(false);
      setFirstName('');
      setLastName('');
      setPassword('');
      setShowPassword(false);
    } else {
      // Login logic
      const user = users.find(
        u => u.firstName === firstName && 
             u.lastName === lastName && 
             u.password === password && 
             u.userType === userType
      );

      if (!user) {
        setErrorMessage('Invalid credentials. Please sign up first or check your information.');
        return;
      }

      const fullName = `${firstName} ${lastName}`;
      if (userType === 'student') {
        (window as any).tempUsername = fullName;
        setAppState({ view: 'student-quiz' });
      } else if (userType === 'teacher') {
        setAppState({ view: 'teacher-dashboard', teacherName: fullName });
      }
      
      setShowModal(false);
      setFirstName('');
      setLastName('');
      setPassword('');
      setShowPassword(false);
    }
  };

  const handleQuizComplete = (interests: string[]) => {
    const storedUsername = (window as any).tempUsername || 'Student';
    setAppState({ view: 'student-dashboard', interests, username: storedUsername });
  };

  const handleCreateClub = (newClub: Omit<Club, 'id' | 'members'>) => {
    const club: Club = {
      ...newClub,
      id: Date.now().toString(),
      members: 0
    };
    setClubs([...clubs, club]);
  };

  const handleCreateAnnouncement = (newAnnouncement: Omit<Announcement, 'id' | 'date'>) => {
    const announcement: Announcement = {
      ...newAnnouncement,
      id: Date.now().toString(),
      date: new Date().toLocaleDateString()
    };
    setAnnouncements([...announcements, announcement]);
  };

  const handleJoinRequest = (clubId: string, studentName: string, teacher: string) => {
    const newRequest: JoinRequest = {
      id: Date.now().toString(),
      clubId,
      clubName: clubs.find(c => c.id === clubId)?.name || 'Unknown Club',
      studentName,
      status: 'pending',
      teacher
    };
    setJoinRequests([...joinRequests, newRequest]);
  };

  const handleApproveJoinRequest = (requestId: string, clubId: string) => {
    setJoinRequests(joinRequests.map(req => 
      req.id === requestId 
        ? { ...req, status: 'approved' }
        : req
    ));
    // Increment club members when approved
    setClubs(clubs.map(club => 
      club.id === clubId 
        ? { ...club, members: club.members + 1 }
        : club
    ));
  };

  const handleRejectJoinRequest = (requestId: string) => {
    setJoinRequests(joinRequests.map(req => 
      req.id === requestId 
        ? { ...req, status: 'rejected' }
        : req
    ));
  };

  const handleLeaveClub = (clubId: string) => {
    setClubs(clubs.map(club => 
      club.id === clubId 
        ? { ...club, members: Math.max(0, club.members - 1) }
        : club
    ));
  };

  const handleLogout = () => {
    setAppState({ view: 'landing' });
  };

  const handleSendMessage = (clubId: string, message: string, sender: string) => {
    const newMessage: ChatMessage = {
      id: Date.now().toString(),
      clubId,
      sender,
      message,
      timestamp: new Date().toLocaleTimeString()
    };
    setChatMessages([...chatMessages, newMessage]);
  };

  // Render based on app state
  if (appState.view === 'student-quiz') {
    return <StudentQuiz onComplete={handleQuizComplete} />;
  }

  if (appState.view === 'student-dashboard') {
    return (
      <StudentDashboard 
        username={appState.username}
        interests={appState.interests} 
        allClubs={clubs}
        announcements={announcements}
        chatMessages={chatMessages}
        joinRequests={joinRequests}
        onJoinRequest={handleJoinRequest}
        onLeaveClub={handleLeaveClub}
        onSendMessage={handleSendMessage}
        onLogout={handleLogout}
      />
    );
  }

  if (appState.view === 'teacher-dashboard') {
    return (
      <TeacherDashboard 
        teacherName={appState.teacherName}
        clubs={clubs}
        announcements={announcements}
        chatMessages={chatMessages}
        joinRequests={joinRequests}
        onCreateClub={handleCreateClub}
        onCreateAnnouncement={handleCreateAnnouncement}
        onSendMessage={handleSendMessage}
        onApproveJoinRequest={handleApproveJoinRequest}
        onRejectJoinRequest={handleRejectJoinRequest}
        onLogout={handleLogout}
      />
    );
  }

  // Landing page
  return (
    <div className="size-full flex flex-col">
      {/* Header */}
      <header className="bg-gradient-to-r from-blue-600 to-blue-800 text-white py-6 px-8 shadow-lg">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <ACTLogo className="h-16 w-auto" />
            <div>
              <h1 className="text-4xl font-bold">ClubHub</h1>
              <p className="text-sm mt-1 opacity-90">Connect. Discover. Engage.</p>
            </div>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1 bg-gradient-to-br from-blue-50 via-white to-blue-100 flex items-center justify-center p-8">
        <div className="max-w-6xl w-full">
          <div className="text-center mb-12">
            <h2 className="text-5xl font-bold text-gray-800 mb-4">Welcome to ClubHub</h2>
            <p className="text-xl text-gray-600">
              ACT Senior High School's premier platform for club management
            </p>
          </div>

          {/* Cards */}
          <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {/* Student Card */}
            <div 
              className="bg-white rounded-2xl shadow-2xl p-8 cursor-pointer transform transition hover:scale-105 hover:shadow-3xl border-2 border-blue-100"
              onClick={() => handleCardClick('student')}
            >
              <div className="flex flex-col items-center text-center">
                <div className="bg-gradient-to-br from-blue-500 to-blue-700 p-6 rounded-full mb-6">
                  <GraduationCap size={64} className="text-white" />
                </div>
                <h3 className="text-3xl font-bold text-gray-800 mb-3">Student Portal</h3>
                <p className="text-gray-600 mb-6">
                  Discover clubs, join activities, and connect with fellow students
                </p>
                <button className="bg-gradient-to-r from-blue-600 to-blue-800 text-white px-8 py-3 rounded-lg font-semibold hover:from-blue-700 hover:to-blue-900 transition shadow-lg">
                  Get Started
                </button>
              </div>
            </div>

            {/* Teacher Card */}
            <div 
              className="bg-white rounded-2xl shadow-2xl p-8 cursor-pointer transform transition hover:scale-105 hover:shadow-3xl border-2 border-blue-100"
              onClick={() => handleCardClick('teacher')}
            >
              <div className="flex flex-col items-center text-center">
                <div className="bg-gradient-to-br from-purple-500 to-purple-700 p-6 rounded-full mb-6">
                  <BookOpen size={64} className="text-white" />
                </div>
                <h3 className="text-3xl font-bold text-gray-800 mb-3">Teacher Portal</h3>
                <p className="text-gray-600 mb-6">
                  Create clubs, manage members, and post announcements
                </p>
                <button className="bg-gradient-to-r from-purple-600 to-purple-800 text-white px-8 py-3 rounded-lg font-semibold hover:from-purple-700 hover:to-purple-900 transition shadow-lg">
                  Get Started
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md mx-4">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-2xl font-bold text-gray-800">
                {isSignUp ? 'Sign Up' : 'Login'} - {userType === 'student' ? 'Student' : 'Teacher'}
              </h3>
              <button 
                className="text-gray-500 hover:text-gray-700 transition" 
                onClick={handleCloseModal}
              >
                <X size={24} />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  First Name
                </label>
                <input
                  type="text"
                  className="block w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  placeholder="Enter your first name"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Last Name
                </label>
                <input
                  type="text"
                  className="block w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  placeholder="Enter your last name"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    className="block w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    required
                  />
                  <button
                    type="button"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>
                </div>
              </div>

              {errorMessage && (
                <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg">
                  {errorMessage}
                </div>
              )}
              
              <button
                type="submit"
                className="w-full bg-gradient-to-r from-blue-600 to-blue-800 text-white py-3 rounded-lg font-semibold hover:from-blue-700 hover:to-blue-900 transition shadow-lg"
              >
                {isSignUp ? 'Sign Up' : 'Login'}
              </button>
            </form>
            
            <div className="mt-6 text-center">
              <button
                className="text-blue-600 hover:text-blue-800 font-medium transition"
                onClick={() => {
                  setIsSignUp(!isSignUp);
                  setErrorMessage('');
                }}
              >
                {isSignUp ? 'Already have an account? Login' : "Don't have an account? Sign Up"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}