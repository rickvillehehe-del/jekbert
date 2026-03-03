import { useState, useRef, useEffect } from 'react';
import { Users, Calendar, Bell, Search, X, MessageCircle, Send } from 'lucide-react';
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

interface StudentDashboardProps {
  username: string;
  interests: string[];
  allClubs: Club[];
  announcements: Announcement[];
  chatMessages: ChatMessage[];
  joinRequests: JoinRequest[];
  onJoinRequest: (clubId: string, studentName: string, teacher: string) => void;
  onLeaveClub: (clubId: string) => void;
  onSendMessage: (clubId: string, message: string, sender: string) => void;
  onLogout: () => void;
}

export function StudentDashboard({ username, interests, allClubs, announcements, chatMessages, joinRequests, onJoinRequest, onLeaveClub, onSendMessage, onLogout }: StudentDashboardProps) {
  const [joinedClubs, setJoinedClubs] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState<'clubs' | 'myClubs' | 'announcements' | 'chat'>('clubs');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<string>('All');
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [selectedChatClub, setSelectedChatClub] = useState<string>('');
  const [currentMessage, setCurrentMessage] = useState('');
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Get user's join requests
  const myJoinRequests = joinRequests.filter(req => req.studentName === username);

  // Filter clubs based on student interests
  const recommendedClubs = allClubs.filter(club => 
    interests.some(interest => club.type.toLowerCase().includes(interest.toLowerCase()))
  );

  // Get all club types for filter
  const clubTypes = ['All', ...Array.from(new Set(allClubs.map(club => club.type)))];

  // Filter recommended clubs by search query
  const filteredRecommendedClubs = recommendedClubs.filter(club =>
    club.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    club.type.toLowerCase().includes(searchQuery.toLowerCase()) ||
    club.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Filter all clubs by search query and filter type
  const filteredAllClubs = allClubs.filter(club => {
    const matchesSearch = club.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      club.type.toLowerCase().includes(searchQuery.toLowerCase()) ||
      club.description.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesFilter = filterType === 'All' || club.type === filterType;
    
    return matchesSearch && matchesFilter;
  });

  const myClubs = allClubs.filter(club => joinedClubs.includes(club.id));
  const myAnnouncements = announcements.filter(announcement => 
    joinedClubs.includes(announcement.clubId)
  );

  // Count total messages in joined clubs
  const totalChatMessages = chatMessages.filter(msg => 
    joinedClubs.includes(msg.clubId)
  ).length;

  const handleJoinClub = (clubId: string) => {
    const club = allClubs.find(c => c.id === clubId);
    if (!club) return;

    if (joinedClubs.includes(clubId)) {
      // Leave club
      setJoinedClubs(joinedClubs.filter(id => id !== clubId));
      onLeaveClub(clubId);
    } else {
      // Send join request to teacher
      onJoinRequest(clubId, username, club.teacher);
    }
  };

  // Check status of join requests
  const getClubJoinStatus = (clubId: string) => {
    const request = myJoinRequests.find(req => req.clubId === clubId);
    if (!request) return null;
    return request.status;
  };

  // Automatically add approved clubs to joinedClubs
  useEffect(() => {
    const approvedClubIds = myJoinRequests
      .filter(req => req.status === 'approved')
      .map(req => req.clubId);
    
    approvedClubIds.forEach(clubId => {
      if (!joinedClubs.includes(clubId)) {
        setJoinedClubs(prev => [...prev, clubId]);
      }
    });
  }, [joinRequests]);

  const handleSendMessage = (clubId: string) => {
    if (currentMessage.trim()) {
      onSendMessage(clubId, currentMessage, username);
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
              <h1 className="text-3xl font-bold">ClubHub - Student Portal</h1>
              <p className="text-sm mt-1 opacity-90">Your interests: {interests.join(', ')}</p>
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
              onClick={() => setActiveTab('clubs')}
              className={`px-6 py-3 rounded-lg font-semibold transition ${
                activeTab === 'clubs'
                  ? 'bg-gradient-to-r from-blue-600 to-blue-800 text-white shadow-lg'
                  : 'bg-white text-gray-700 hover:bg-gray-100'
              }`}
            >
              Discover Clubs
            </button>
            <button
              onClick={() => setActiveTab('myClubs')}
              className={`px-6 py-3 rounded-lg font-semibold transition ${
                activeTab === 'myClubs'
                  ? 'bg-gradient-to-r from-blue-600 to-blue-800 text-white shadow-lg'
                  : 'bg-white text-gray-700 hover:bg-gray-100'
              }`}
            >
              My Clubs ({myClubs.length})
            </button>
            <button
              onClick={() => setActiveTab('announcements')}
              className={`px-6 py-3 rounded-lg font-semibold transition relative ${
                activeTab === 'announcements'
                  ? 'bg-gradient-to-r from-blue-600 to-blue-800 text-white shadow-lg'
                  : 'bg-white text-gray-700 hover:bg-gray-100'
              }`}
            >
              Announcements
              {myAnnouncements.length > 0 && (
                <span className="absolute -top-2 -right-2 bg-blue-500 text-white text-xs rounded-full w-6 h-6 flex items-center justify-center font-bold">
                  {myAnnouncements.length}
                </span>
              )}
            </button>
            <button
              onClick={() => setActiveTab('chat')}
              className={`px-6 py-3 rounded-lg font-semibold transition relative ${
                activeTab === 'chat'
                  ? 'bg-gradient-to-r from-blue-600 to-blue-800 text-white shadow-lg'
                  : 'bg-white text-gray-700 hover:bg-gray-100'
              }`}
            >
              Chat
              {totalChatMessages > 0 && (
                <span className="absolute -top-2 -right-2 bg-blue-500 text-white text-xs rounded-full w-6 h-6 flex items-center justify-center font-bold">
                  {totalChatMessages}
                </span>
              )}
            </button>
          </div>

          {/* Discover Clubs Tab */}
          {activeTab === 'clubs' && (
            <div>
              {/* Search and Filter Bar */}
              <div className="mb-6 grid md:grid-cols-4 gap-4">
                <div className="md:col-span-3 relative">
                  <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                  <input
                    type="text"
                    placeholder="Search clubs by name, type, or description..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white shadow-sm"
                  />
                </div>
                <select
                  value={filterType}
                  onChange={(e) => setFilterType(e.target.value)}
                  className="px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white shadow-sm font-medium text-gray-700"
                >
                  {clubTypes.map(type => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
              </div>
              
              {/* Recommended Clubs Section */}
              <div className="mb-12">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold text-gray-800">Recommended for You</h2>
                  <span className="bg-blue-100 text-blue-700 px-4 py-2 rounded-full text-sm font-semibold">
                    Based on your interests
                  </span>
                </div>
                {filteredRecommendedClubs.length === 0 ? (
                  <div className="bg-white rounded-xl p-8 text-center text-gray-600">
                    {searchQuery ? `No recommended clubs found matching "${searchQuery}"` : 'No clubs match your interests yet. Check all available clubs below!'}
                  </div>
                ) : (
                  <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredRecommendedClubs.map(club => (
                      <div key={club.id} className="bg-gradient-to-br from-blue-50 to-white rounded-xl shadow-lg p-6 hover:shadow-xl transition border-2 border-blue-200">
                        <div className="flex items-start justify-between mb-4">
                          <div>
                            <h3 className="text-xl font-bold text-gray-800">{club.name}</h3>
                            <span className="inline-block mt-2 px-3 py-1 bg-blue-600 text-white text-sm rounded-full font-semibold">
                              {club.type}
                            </span>
                          </div>
                        </div>
                        <p className="text-gray-600 mb-4">{club.description}</p>
                        <div className="flex items-center text-sm text-gray-500 mb-4">
                          <Users size={16} className="mr-2" />
                          <span>{club.members} members</span>
                        </div>
                        <p className="text-sm text-gray-500 mb-4">Teacher: {club.teacher}</p>
                        <button
                          onClick={() => handleJoinClub(club.id)}
                          disabled={getClubJoinStatus(club.id) === 'pending' || getClubJoinStatus(club.id) === 'rejected'}
                          className={`w-full py-2 rounded-lg font-semibold transition ${
                            joinedClubs.includes(club.id)
                              ? 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                              : getClubJoinStatus(club.id) === 'pending'
                              ? 'bg-yellow-100 text-yellow-700 cursor-not-allowed'
                              : getClubJoinStatus(club.id) === 'rejected'
                              ? 'bg-red-100 text-red-700 cursor-not-allowed'
                              : 'bg-gradient-to-r from-blue-600 to-blue-800 text-white hover:from-blue-700 hover:to-blue-900'
                          }`}
                        >
                          {joinedClubs.includes(club.id) 
                            ? 'Leave Club' 
                            : getClubJoinStatus(club.id) === 'pending'
                            ? 'Pending Approval'
                            : getClubJoinStatus(club.id) === 'rejected'
                            ? 'Request Rejected'
                            : 'Request to Join'}
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* All Available Clubs Section */}
              <div>
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold text-gray-800">All Available Clubs</h2>
                  <span className="bg-gray-100 text-gray-700 px-4 py-2 rounded-full text-sm font-semibold">
                    {filteredAllClubs.length} {filteredAllClubs.length === 1 ? 'club' : 'clubs'}
                  </span>
                </div>
                {filteredAllClubs.length === 0 ? (
                  <div className="bg-white rounded-xl p-8 text-center text-gray-600">
                    No clubs found. Try adjusting your search or filter.
                  </div>
                ) : (
                  <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredAllClubs.map(club => (
                      <div key={club.id} className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition">
                        <div className="flex items-start justify-between mb-4">
                          <div>
                            <h3 className="text-xl font-bold text-gray-800">{club.name}</h3>
                            <span className="inline-block mt-2 px-3 py-1 bg-gray-100 text-gray-700 text-sm rounded-full">
                              {club.type}
                            </span>
                          </div>
                        </div>
                        <p className="text-gray-600 mb-4">{club.description}</p>
                        <div className="flex items-center text-sm text-gray-500 mb-4">
                          <Users size={16} className="mr-2" />
                          <span>{club.members} members</span>
                        </div>
                        <p className="text-sm text-gray-500 mb-4">Teacher: {club.teacher}</p>
                        <button
                          onClick={() => handleJoinClub(club.id)}
                          disabled={getClubJoinStatus(club.id) === 'pending' || getClubJoinStatus(club.id) === 'rejected'}
                          className={`w-full py-2 rounded-lg font-semibold transition ${
                            joinedClubs.includes(club.id)
                              ? 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                              : getClubJoinStatus(club.id) === 'pending'
                              ? 'bg-yellow-100 text-yellow-700 cursor-not-allowed'
                              : getClubJoinStatus(club.id) === 'rejected'
                              ? 'bg-red-100 text-red-700 cursor-not-allowed'
                              : 'bg-gradient-to-r from-blue-600 to-blue-800 text-white hover:from-blue-700 hover:to-blue-900'
                          }`}
                        >
                          {joinedClubs.includes(club.id) 
                            ? 'Leave Club' 
                            : getClubJoinStatus(club.id) === 'pending'
                            ? 'Pending Approval'
                            : getClubJoinStatus(club.id) === 'rejected'
                            ? 'Request Rejected'
                            : 'Request to Join'}
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* My Clubs Tab */}
          {activeTab === 'myClubs' && (
            <div>
              <h2 className="text-2xl font-bold text-gray-800 mb-6">My Clubs</h2>
              {myClubs.length === 0 ? (
                <div className="bg-white rounded-xl p-8 text-center text-gray-600">
                  You haven't joined any clubs yet. Explore the "Discover Clubs" tab to find clubs that interest you!
                </div>
              ) : (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {myClubs.map(club => (
                    <div key={club.id} className="bg-white rounded-xl shadow-lg p-6">
                      <h3 className="text-xl font-bold text-gray-800 mb-2">{club.name}</h3>
                      <span className="inline-block mb-3 px-3 py-1 bg-green-100 text-green-700 text-sm rounded-full">
                        Joined
                      </span>
                      <p className="text-gray-600 mb-3">{club.description}</p>
                      <p className="text-sm text-gray-500 mb-4">Teacher: {club.teacher}</p>
                      <button
                        onClick={() => handleJoinClub(club.id)}
                        className="w-full bg-red-100 text-red-700 py-2 rounded-lg font-semibold hover:bg-red-200 transition"
                      >
                        Leave Club
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Announcements Tab */}
          {activeTab === 'announcements' && (
            <div>
              <h2 className="text-2xl font-bold text-gray-800 mb-6">Club Announcements</h2>
              {myAnnouncements.length === 0 ? (
                <div className="bg-white rounded-xl p-8 text-center text-gray-600">
                  No announcements yet. Join clubs to see their announcements here!
                </div>
              ) : (
                <div className="space-y-4">
                  {myAnnouncements.map(announcement => (
                    <div key={announcement.id} className="bg-white rounded-xl shadow-lg p-6">
                      <div className="flex items-start">
                        <Bell className="text-blue-600 mr-4 mt-1" size={24} />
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
          )}

          {/* Chat Tab */}
          {activeTab === 'chat' && (
            <div>
              <h2 className="text-2xl font-bold text-gray-800 mb-6">Club Chat</h2>
              {myClubs.length === 0 ? (
                <div className="bg-white rounded-xl p-8 text-center text-gray-600">
                  You need to join a club first to start chatting!
                </div>
              ) : (
                <div className="grid md:grid-cols-4 gap-6">
                  {/* Club List */}
                  <div className="md:col-span-1 bg-white rounded-xl shadow-lg p-4">
                    <h3 className="font-bold text-gray-800 mb-4">Your Clubs</h3>
                    <div className="space-y-2">
                      {myClubs.map(club => (
                        <button
                          key={club.id}
                          onClick={() => setSelectedChatClub(club.id)}
                          className={`w-full text-left p-3 rounded-lg transition ${
                            selectedChatClub === club.id
                              ? 'bg-blue-600 text-white'
                              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                          }`}
                        >
                          {club.name}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Chat Area */}
                  <div className="md:col-span-3">
                    {selectedChatClub ? (
                      <div className="bg-white rounded-xl shadow-lg p-6 h-full flex flex-col">
                        <div className="flex items-center justify-between mb-4 pb-4 border-b">
                          <h3 className="text-xl font-bold text-gray-800">
                            {myClubs.find(c => c.id === selectedChatClub)?.name}
                          </h3>
                          <MessageCircle className="text-blue-600" size={24} />
                        </div>
                        
                        <div className="flex-1 overflow-y-auto mb-4 space-y-3">
                          {chatMessages
                            .filter(msg => msg.clubId === selectedChatClub)
                            .map(msg => (
                              <div 
                                key={msg.id} 
                                className={`flex ${msg.sender === username ? 'justify-end' : 'justify-start'}`}
                              >
                                <div className="max-w-xs">
                                  {msg.sender !== username && (
                                    <p className="text-xs text-gray-500 mb-1 ml-2">{msg.sender}</p>
                                  )}
                                  <div 
                                    className={`p-3 rounded-lg ${
                                      msg.sender === username 
                                        ? 'bg-blue-600 text-white rounded-br-none' 
                                        : 'bg-gray-100 text-gray-800 rounded-bl-none'
                                    }`}
                                  >
                                    <p className="text-sm break-words">{msg.message}</p>
                                    <p className={`text-xs mt-1 ${
                                      msg.sender === username ? 'text-blue-100' : 'text-gray-500'
                                    }`}>
                                      {msg.timestamp}
                                    </p>
                                  </div>
                                </div>
                              </div>
                            ))}
                          <div ref={chatEndRef} />
                        </div>
                        
                        <form 
                          onSubmit={(e) => {
                            e.preventDefault();
                            handleSendMessage(selectedChatClub);
                          }}
                          className="flex gap-2"
                        >
                          <input
                            type="text"
                            placeholder="Type a message..."
                            value={currentMessage}
                            onChange={(e) => setCurrentMessage(e.target.value)}
                            className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                          />
                          <button
                            type="submit"
                            className="bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 transition flex items-center gap-2"
                          >
                            <Send size={20} />
                          </button>
                        </form>
                      </div>
                    ) : (
                      <div className="bg-white rounded-xl shadow-lg p-8 text-center text-gray-600 h-full flex items-center justify-center">
                        <div>
                          <MessageCircle size={48} className="mx-auto mb-4 text-gray-400" />
                          <p>Select a club from the left to start chatting!</p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </main>

      {/* Logout Modal */}
      {showLogoutModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center">
          <div className="bg-white rounded-lg p-8 shadow-lg">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-gray-800">Logout</h2>
              <button
                onClick={() => setShowLogoutModal(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                <X size={24} />
              </button>
            </div>
            <p className="text-gray-600 mb-6">Are you sure you want to logout?</p>
            <div className="flex justify-end">
              <button
                onClick={() => setShowLogoutModal(false)}
                className="bg-gray-200 text-gray-700 px-6 py-2 rounded-lg font-semibold hover:bg-gray-300 transition"
              >
                Cancel
              </button>
              <button
                onClick={onLogout}
                className="bg-blue-600 text-white px-6 py-2 rounded-lg font-semibold hover:bg-blue-700 transition"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}