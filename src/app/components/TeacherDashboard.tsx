import { useState, useRef, useEffect } from 'react';
import { Plus, Bell, X, MessageCircle, Send, Users, MessageSquare } from 'lucide-react';
import { ACTLogo } from './ACTLogo';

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

interface TeacherDashboardProps {
  teacherName: string;
  clubs: Club[];
  announcements: Announcement[];
  chatMessages: ChatMessage[];
  joinRequests: JoinRequest[];
  onCreateClub: (club: Omit<Club, 'id' | 'members'>) => void;
  onCreateAnnouncement: (announcement: Omit<Announcement, 'id' | 'date'>) => void;
  onSendMessage: (clubId: string, message: string, sender: string) => void;
  onApproveJoinRequest: (requestId: string, clubId: string) => void;
  onRejectJoinRequest: (requestId: string) => void;
  onLogout: () => void;
}

export function TeacherDashboard({ 
  teacherName, 
  clubs, 
  announcements,
  chatMessages,
  joinRequests,
  onCreateClub, 
  onCreateAnnouncement,
  onSendMessage,
  onApproveJoinRequest,
  onRejectJoinRequest,
  onLogout 
}: TeacherDashboardProps) {
  const [showClubModal, setShowClubModal] = useState(false);
  const [showAnnouncementModal, setShowAnnouncementModal] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [selectedClub, setSelectedClub] = useState<string>('');
  const [activeTab, setActiveTab] = useState<'dashboard' | 'requests' | 'chat'>('dashboard');
  const [selectedChatClub, setSelectedChatClub] = useState<string>('');
  const [currentMessage, setCurrentMessage] = useState('');
  const chatEndRef = useRef<HTMLDivElement>(null);
  
  const [clubName, setClubName] = useState('');
  const [clubType, setClubType] = useState('');
  const [clubDescription, setClubDescription] = useState('');
  
  const [announcementMessage, setAnnouncementMessage] = useState('');

  const myClubs = clubs.filter(club => club.teacher === teacherName);
  const myAnnouncements = announcements.filter(announcement => 
    myClubs.some(club => club.id === announcement.clubId)
  );

  // Get join requests for my clubs
  const myJoinRequests = joinRequests.filter(req => req.teacher === teacherName);
  const pendingRequests = myJoinRequests.filter(req => req.status === 'pending');

  const handleCreateClub = (e: React.FormEvent) => {
    e.preventDefault();
    onCreateClub({
      name: clubName,
      type: clubType,
      description: clubDescription,
      teacher: teacherName
    });
    setClubName('');
    setClubType('');
    setClubDescription('');
    setShowClubModal(false);
  };

  const handleCreateAnnouncement = (e: React.FormEvent) => {
    e.preventDefault();
    const club = myClubs.find(c => c.id === selectedClub);
    if (club) {
      onCreateAnnouncement({
        clubId: selectedClub,
        clubName: club.name,
        message: announcementMessage
      });
      setAnnouncementMessage('');
      setSelectedClub('');
      setShowAnnouncementModal(false);
    }
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (currentMessage.trim() && selectedChatClub) {
      onSendMessage(selectedChatClub, currentMessage, teacherName);
      setCurrentMessage('');
    }
  };

  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [chatMessages]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-100">
      <header className="bg-gradient-to-r from-blue-600 to-blue-800 text-white py-6 px-8 shadow-lg">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-4">
            <ACTLogo className="h-12 w-auto" />
            <div>
              <h1 className="text-3xl font-bold">ClubHub - Teacher Portal</h1>
              <p className="text-sm mt-1 opacity-90">Welcome, {teacherName}</p>
            </div>
          </div>
          <button 
            onClick={() => setShowLogoutModal(true)}
            className="bg-white text-blue-600 px-6 py-2 rounded-lg font-semibold hover:bg-blue-50 transition"
          >
            Logout
          </button>
        </div>
      </header>

      <main className="p-8">
        <div className="max-w-7xl mx-auto">
          {/* Tabs */}
          <div className="flex space-x-4 mb-8">
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`px-6 py-3 rounded-lg font-semibold transition ${
                activeTab === 'dashboard'
                  ? 'bg-gradient-to-r from-blue-600 to-blue-800 text-white shadow-lg'
                  : 'bg-white text-gray-700 hover:bg-gray-100'
              }`}
            >
              Dashboard
            </button>
            <button
              onClick={() => setActiveTab('requests')}
              className={`px-6 py-3 rounded-lg font-semibold transition ${
                activeTab === 'requests'
                  ? 'bg-gradient-to-r from-blue-600 to-blue-800 text-white shadow-lg'
                  : 'bg-white text-gray-700 hover:bg-gray-100'
              }`}
            >
              Requests
            </button>
            <button
              onClick={() => setActiveTab('chat')}
              className={`px-6 py-3 rounded-lg font-semibold transition ${
                activeTab === 'chat'
                  ? 'bg-gradient-to-r from-blue-600 to-blue-800 text-white shadow-lg'
                  : 'bg-white text-gray-700 hover:bg-gray-100'
              }`}
            >
              Chat
            </button>
          </div>

          {/* Dashboard Tab */}
          {activeTab === 'dashboard' && (
            <>
              {/* Club Management Dashboard */}
              <div className="mb-8">
                <h2 className="text-2xl font-bold text-gray-800 mb-6">Club Management Dashboard</h2>
                <div className="grid md:grid-cols-3 gap-6 mb-8">
                  {/* Total Clubs */}
                  <div className="bg-gradient-to-br from-purple-500 to-purple-600 text-white rounded-xl shadow-lg p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-purple-100 text-sm mb-1">Total Clubs</p>
                        <h3 className="text-4xl font-bold">{myClubs.length}</h3>
                      </div>
                      <div className="bg-white bg-opacity-20 p-4 rounded-full">
                        <Users size={32} />
                      </div>
                    </div>
                  </div>

                  {/* Total Members */}
                  <div className="bg-gradient-to-br from-blue-500 to-blue-600 text-white rounded-xl shadow-lg p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-blue-100 text-sm mb-1">Total Members</p>
                        <h3 className="text-4xl font-bold">
                          {myClubs.reduce((total, club) => total + club.members, 0)}
                        </h3>
                      </div>
                      <div className="bg-white bg-opacity-20 p-4 rounded-full">
                        <Users size={32} />
                      </div>
                    </div>
                  </div>

                  {/* Total Announcements */}
                  <div className="bg-gradient-to-br from-pink-500 to-pink-600 text-white rounded-xl shadow-lg p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-pink-100 text-sm mb-1">Total Announcements</p>
                        <h3 className="text-4xl font-bold">{myAnnouncements.length}</h3>
                      </div>
                      <div className="bg-white bg-opacity-20 p-4 rounded-full">
                        <MessageSquare size={32} />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex space-x-4 mb-8">
                <button
                  onClick={() => setShowClubModal(true)}
                  className="flex items-center px-6 py-3 bg-purple-600 text-white rounded-lg font-semibold hover:bg-purple-700 transition shadow-lg"
                >
                  <Plus className="mr-2" size={20} />
                  Create New Club
                </button>
                <button
                  onClick={() => setShowAnnouncementModal(true)}
                  className="flex items-center px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition shadow-lg"
                  disabled={myClubs.length === 0}
                >
                  <MessageSquare className="mr-2" size={20} />
                  Post Announcement
                </button>
              </div>

              {/* My Clubs Section */}
              <div className="mb-8">
                <h2 className="text-2xl font-bold text-gray-800 mb-6">My Clubs</h2>
                {myClubs.length === 0 ? (
                  <div className="bg-white rounded-xl p-8 text-center text-gray-600">
                    You haven't created any clubs yet. Click "Create New Club" to get started!
                  </div>
                ) : (
                  <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {myClubs.map(club => (
                      <div key={club.id} className="bg-white rounded-xl shadow-lg p-6">
                        <h3 className="text-xl font-bold text-gray-800 mb-2">{club.name}</h3>
                        <span className="inline-block mb-3 px-3 py-1 bg-purple-100 text-purple-700 text-sm rounded-full">
                          {club.type}
                        </span>
                        <p className="text-gray-600 mb-4">{club.description}</p>
                        <div className="flex items-center text-sm text-gray-500">
                          <Users size={16} className="mr-2" />
                          <span>{club.members} members</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* My Announcements Section */}
              <div>
                <h2 className="text-2xl font-bold text-gray-800 mb-6">My Announcements</h2>
                {myAnnouncements.length === 0 ? (
                  <div className="bg-white rounded-xl p-8 text-center text-gray-600">
                    No announcements posted yet.
                  </div>
                ) : (
                  <div className="space-y-4">
                    {myAnnouncements.map(announcement => (
                      <div key={announcement.id} className="bg-white rounded-xl shadow-lg p-6">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center justify-between mb-2">
                              <h3 className="text-lg font-bold text-gray-800">{announcement.clubName}</h3>
                              <span className="text-sm text-gray-500">{announcement.date}</span>
                            </div>
                            <p className="text-gray-600">{announcement.message}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}

          {/* Requests Tab */}
          {activeTab === 'requests' && (
            <>
              {/* Join Requests Section */}
              <div className="mb-8">
                <h2 className="text-2xl font-bold text-gray-800 mb-6">Join Requests</h2>
                {pendingRequests.length === 0 ? (
                  <div className="bg-white rounded-xl p-8 text-center text-gray-600">
                    No pending join requests.
                  </div>
                ) : (
                  <div className="space-y-4">
                    {pendingRequests.map(request => (
                      <div key={request.id} className="bg-white rounded-xl shadow-lg p-6">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center justify-between mb-2">
                              <h3 className="text-lg font-bold text-gray-800">{request.clubName}</h3>
                              <span className="text-sm text-gray-500">{request.studentName}</span>
                            </div>
                            <p className="text-gray-600">Status: {request.status}</p>
                          </div>
                          <div className="flex space-x-4">
                            <button
                              className="bg-green-600 hover:bg-green-700 text-white py-3 px-4 rounded-lg font-semibold shadow-lg transition"
                              onClick={() => onApproveJoinRequest(request.id, request.clubId)}
                            >
                              Approve
                            </button>
                            <button
                              className="bg-red-600 hover:bg-red-700 text-white py-3 px-4 rounded-lg font-semibold shadow-lg transition"
                              onClick={() => onRejectJoinRequest(request.id)}
                            >
                              Reject
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}

          {/* Chat Tab */}
          {activeTab === 'chat' && (
            <>
              {/* Chat Section */}
              <div className="mb-8">
                <h2 className="text-2xl font-bold text-gray-800 mb-6">Chat</h2>
                {myClubs.length === 0 ? (
                  <div className="bg-white rounded-xl p-8 text-center text-gray-600">
                    You haven't created any clubs yet. Click "Create New Club" to get started!
                  </div>
                ) : (
                  <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {myClubs.map(club => (
                      <div key={club.id} className="bg-white rounded-xl shadow-lg p-6">
                        <h3 className="text-xl font-bold text-gray-800 mb-2">{club.name}</h3>
                        <span className="inline-block mb-3 px-3 py-1 bg-purple-100 text-purple-700 text-sm rounded-full">
                          {club.type}
                        </span>
                        <p className="text-gray-600 mb-4">{club.description}</p>
                        <div className="flex items-center text-sm text-gray-500">
                          <Users size={16} className="mr-2" />
                          <span>{club.members} members</span>
                        </div>
                        <button
                          onClick={() => setSelectedChatClub(club.id)}
                          className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-lg font-semibold shadow-lg transition"
                        >
                          Chat
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Chat Messages */}
              {selectedChatClub && (
                <div className="bg-white rounded-xl shadow-lg p-6">
                  <h3 className="text-xl font-bold text-gray-800 mb-4">Chat with {myClubs.find(club => club.id === selectedChatClub)?.name}</h3>
                  <div className="h-80 overflow-y-auto mb-4">
                    {chatMessages.filter(msg => msg.clubId === selectedChatClub).map(msg => (
                      <div key={msg.id} className="mb-4">
                        <div className="flex items-center">
                          <MessageCircle size={20} className="mr-2" />
                          <span className="text-sm text-gray-500">{msg.sender}</span>
                        </div>
                        <p className="text-gray-600">{msg.message}</p>
                      </div>
                    ))}
                    <div ref={chatEndRef} />
                  </div>
                  <form onSubmit={handleSendMessage} className="flex">
                    <input
                      type="text"
                      className="block w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      value={currentMessage}
                      onChange={(e) => setCurrentMessage(e.target.value)}
                      placeholder="Type a message..."
                      required
                    />
                    <button
                      type="submit"
                      className="bg-blue-600 hover:bg-blue-700 text-white py-3 px-4 rounded-lg font-semibold shadow-lg transition"
                    >
                      <Send size={20} />
                    </button>
                  </form>
                </div>
              )}
            </>
          )}
        </div>
      </main>

      {/* Create Club Modal */}
      {showClubModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md mx-4">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-2xl font-bold text-gray-800">Create New Club</h3>
              <button 
                className="text-gray-500 hover:text-gray-700 transition" 
                onClick={() => setShowClubModal(false)}
              >
                <X size={24} />
              </button>
            </div>
            
            <form onSubmit={handleCreateClub} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Club Name
                </label>
                <input
                  type="text"
                  className="block w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                  value={clubName}
                  onChange={(e) => setClubName(e.target.value)}
                  placeholder="e.g., Basketball Club"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Club Type
                </label>
                <select
                  className="block w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                  value={clubType}
                  onChange={(e) => setClubType(e.target.value)}
                  required
                >
                  <option value="">Select a type</option>
                  <option value="Sports">Sports</option>
                  <option value="Arts">Arts</option>
                  <option value="Technology">Technology</option>
                  <option value="Academic">Academic</option>
                  <option value="Music">Music</option>
                  <option value="Drama">Drama</option>
                  <option value="Community Service">Community Service</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Description
                </label>
                <textarea
                  className="block w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                  value={clubDescription}
                  onChange={(e) => setClubDescription(e.target.value)}
                  placeholder="Describe your club..."
                  rows={4}
                  required
                />
              </div>
              
              <button
                type="submit"
                className="w-full bg-purple-600 hover:bg-purple-700 text-white py-3 rounded-lg font-semibold shadow-lg transition"
              >
                Create Club
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Create Announcement Modal */}
      {showAnnouncementModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md mx-4">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-2xl font-bold text-gray-800">Post Announcement</h3>
              <button 
                className="text-gray-500 hover:text-gray-700 transition" 
                onClick={() => setShowAnnouncementModal(false)}
              >
                <X size={24} />
              </button>
            </div>
            
            <form onSubmit={handleCreateAnnouncement} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Select Club
                </label>
                <select
                  className="block w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={selectedClub}
                  onChange={(e) => setSelectedClub(e.target.value)}
                  required
                >
                  <option value="">Choose a club</option>
                  {myClubs.map(club => (
                    <option key={club.id} value={club.id}>{club.name}</option>
                  ))}
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Announcement Message
                </label>
                <textarea
                  className="block w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={announcementMessage}
                  onChange={(e) => setAnnouncementMessage(e.target.value)}
                  placeholder="Write your announcement..."
                  rows={4}
                  required
                />
              </div>
              
              <button
                type="submit"
                className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-lg font-semibold shadow-lg transition"
              >
                Post Announcement
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Logout Modal */}
      {showLogoutModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md mx-4">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-2xl font-bold text-gray-800">Logout</h3>
              <button 
                className="text-gray-500 hover:text-gray-700 transition" 
                onClick={() => setShowLogoutModal(false)}
              >
                <X size={24} />
              </button>
            </div>
            
            <div className="text-center">
              <p className="text-gray-600 mb-6">Are you sure you want to logout?</p>
              <div className="flex justify-center space-x-4">
                <button
                  className="bg-gray-300 hover:bg-gray-400 text-gray-700 px-6 py-3 rounded-lg font-semibold transition"
                  onClick={() => setShowLogoutModal(false)}
                >
                  Cancel
                </button>
                <button
                  className="bg-red-600 hover:bg-red-700 text-white px-6 py-3 rounded-lg font-semibold transition"
                  onClick={onLogout}
                >
                  Logout
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}