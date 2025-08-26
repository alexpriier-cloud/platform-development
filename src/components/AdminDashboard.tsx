import React, { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Input } from './ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Users, CheckCircle, XCircle, Search, LogOut, School, MapPin, Phone, Mail, Calendar, BarChart3, Download, Upload, Filter, Plus, Edit, Trash2, Eye, Building, GraduationCap, FileText, AlertCircle } from 'lucide-react';
import { UserRole } from '../constants/types';
import { projectId, publicAnonKey } from '../utils/supabase/info';

interface PendingUser {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  organizationName?: string;
  registrationDate: string;
  status: 'pending' | 'approved' | 'rejected';
  schoolInfo?: SchoolInfo;
}

interface SchoolInfo {
  id: string;
  name: string;
  ice?: string;
  address: string;
  type: 'public' | 'private';
  phone?: string;
  email?: string;
  principalName?: string;
  studentCount?: number;
  teacherCount?: number;
  establishedYear?: number;
  status: 'active' | 'inactive' | 'pending';
  verificationStatus: 'verified' | 'pending' | 'rejected';
  lastUpdated: string;
  registrationDate: string;
}

interface SchoolStats {
  totalSchools: number;
  activeSchools: number;
  pendingVerification: number;
  publicSchools: number;
  privateSchools: number;
  totalStudents: number;
  totalTeachers: number;
}

interface AdminDashboardProps {
  onSignOut: () => void;
}

export function AdminDashboard({ onSignOut }: AdminDashboardProps) {
  const [pendingUsers, setPendingUsers] = useState<PendingUser[]>([]);
  const [approvedUsers, setApprovedUsers] = useState<PendingUser[]>([]);
  const [rejectedUsers, setRejectedUsers] = useState<PendingUser[]>([]);
  const [schools, setSchools] = useState<SchoolInfo[]>([]);
  const [schoolStats, setSchoolStats] = useState<SchoolStats>({
    totalSchools: 0,
    activeSchools: 0,
    pendingVerification: 0,
    publicSchools: 0,
    privateSchools: 0,
    totalStudents: 0,
    totalTeachers: 0
  });
  const [searchTerm, setSearchTerm] = useState('');
  const [schoolSearchTerm, setSchoolSearchTerm] = useState('');
  const [selectedSchoolFilter, setSelectedSchoolFilter] = useState<'all' | 'public' | 'private' | 'verified' | 'pending'>('all');
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('users');
  const [showAddSchoolModal, setShowAddSchoolModal] = useState(false);
  const [editingSchool, setEditingSchool] = useState<SchoolInfo | null>(null);

  useEffect(() => {
    // Test if the server is reachable first
    testServerConnection();
    fetchUsers();
    fetchSchools();
    generateMockData();
  }, []);

  const generateMockData = () => {
    // Generate mock school data for demonstration
    const mockSchools: SchoolInfo[] = [
      {
        id: '1',
        name: 'École Primaire Al Massira',
        ice: 'ICE001234567',
        address: '123 Rue Mohammed V, Casablanca',
        type: 'public',
        phone: '+212 522 123 456',
        email: 'contact@almassira.edu.ma',
        principalName: 'Ahmed Benali',
        studentCount: 450,
        teacherCount: 25,
        establishedYear: 1985,
        status: 'active',
        verificationStatus: 'verified',
        lastUpdated: new Date().toISOString(),
        registrationDate: '2024-01-15'
      },
      {
        id: '2',
        name: 'Lycée Privé International',
        address: '45 Boulevard Zerktouni, Rabat',
        type: 'private',
        phone: '+212 537 654 321',
        email: 'info@lpi.ma',
        principalName: 'Fatima Alaoui',
        studentCount: 320,
        teacherCount: 18,
        establishedYear: 2010,
        status: 'active',
        verificationStatus: 'pending',
        lastUpdated: new Date().toISOString(),
        registrationDate: '2024-02-20'
      },
      {
        id: '3',
        name: 'École Maternelle Les Petits Génies',
        address: '78 Avenue Hassan II, Marrakech',
        type: 'private',
        phone: '+212 524 987 654',
        email: 'contact@petitsgenies.ma',
        principalName: 'Youssef Tazi',
        studentCount: 180,
        teacherCount: 12,
        establishedYear: 2015,
        status: 'active',
        verificationStatus: 'verified',
        lastUpdated: new Date().toISOString(),
        registrationDate: '2024-03-10'
      }
    ];
    setSchools(mockSchools);
    
    // Calculate stats
    const stats: SchoolStats = {
      totalSchools: mockSchools.length,
      activeSchools: mockSchools.filter(s => s.status === 'active').length,
      pendingVerification: mockSchools.filter(s => s.verificationStatus === 'pending').length,
      publicSchools: mockSchools.filter(s => s.type === 'public').length,
      privateSchools: mockSchools.filter(s => s.type === 'private').length,
      totalStudents: mockSchools.reduce((sum, s) => sum + (s.studentCount || 0), 0),
      totalTeachers: mockSchools.reduce((sum, s) => sum + (s.teacherCount || 0), 0)
    };
    setSchoolStats(stats);
  };

  const fetchSchools = async () => {
    // In a real implementation, this would fetch from the API
    // For now, we'll use mock data
    console.log('Fetching schools...');
  };

  const testServerConnection = async () => {
    try {
      const healthUrl = `https://${projectId}.supabase.co/functions/v1/make-server-d32fede4/health`;
      console.log('Testing server connection:', healthUrl);
      
      const response = await fetch(healthUrl);
      console.log('Health check response:', response.status, response.statusText);
      
      if (response.ok) {
        const data = await response.json();
        console.log('Server is reachable:', data);
      } else {
        console.error('Server health check failed:', response.status);
      }
    } catch (error) {
      console.error('Server connection test failed:', error);
    }
  };

  const fetchUsers = async () => {
    setIsLoading(true);
    try {
      const url = `https://${projectId}.supabase.co/functions/v1/make-server-d32fede4/admin/users`;
      console.log('Fetching users from:', url);
      console.log('Using Supabase anon key for authentication');
      
      const response = await fetch(url, {
        headers: {
          'Authorization': `Bearer ${publicAnonKey}`,
          'Content-Type': 'application/json',
          'X-Admin-Request': 'true' // Special header to identify admin requests
        }
      });

      console.log('Response status:', response.status);
      console.log('Response headers:', response.headers);
      
      if (response.ok) {
        const data = await response.json();
        console.log('Users data received:', data);
        setPendingUsers(data.filter((user: PendingUser) => user.status === 'pending'));
        setApprovedUsers(data.filter((user: PendingUser) => user.status === 'approved'));
        setRejectedUsers(data.filter((user: PendingUser) => user.status === 'rejected'));
      } else {
        const errorText = await response.text();
        console.error('Failed to fetch users:', response.status, response.statusText);
        console.error('Error response:', errorText);
        alert(`Failed to fetch users: ${response.status} - ${response.statusText}`);
      }
    } catch (error) {
      console.error('Error fetching users:', error);
      alert(`Network error: ${error.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleUserAction = async (userId: string, action: 'approve' | 'reject') => {
    setIsLoading(true);
    try {
      const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-d32fede4/admin/users/${userId}/${action}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${publicAnonKey}`,
          'Content-Type': 'application/json',
          'X-Admin-Request': 'true' // Special header to identify admin requests
        }
      });

      if (response.ok) {
        // Refresh the users list
        await fetchUsers();
      } else {
        console.error(`Failed to ${action} user:`, response.status, response.statusText);
        alert(`Failed to ${action} user`);
      }
    } catch (error) {
      console.error(`Error ${action}ing user:`, error);
      alert(`Failed to ${action} user`);
    } finally {
      setIsLoading(false);
    }
  };

  const getRoleBadgeColor = (role: UserRole) => {
    switch (role) {
      case 'teacher-public': return 'bg-sky-blue text-black';
      case 'teacher-private': return 'bg-pastel-yellow text-black';
      case 'association': return 'bg-soft-pink text-black';
      case 'partner': return 'bg-lavender text-black';
      case 'family': return 'bg-lime-green text-black';
      default: return 'bg-gray-200 text-black';
    }
  };

  const getRoleDisplayName = (role: UserRole) => {
    switch (role) {
      case 'teacher-public': return 'École Publique';
      case 'teacher-private': return 'École Privée';
      case 'association': return 'Association';
      case 'partner': return 'Partenaire';
      case 'family': return 'Famille';
      default: return role;
    }
  };

  const filterUsers = (users: PendingUser[]) => {
    if (!searchTerm) return users;
    return users.filter(user => 
      user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (user.organizationName && user.organizationName.toLowerCase().includes(searchTerm.toLowerCase()))
    );
  };

  const UserCard = ({ user, showActions = false }: { user: PendingUser; showActions?: boolean }) => (
    <Card className="mb-4 border-2 border-dashed" style={{ borderColor: 'var(--lime-green)' }}>
      <CardContent className="p-4">
        <div className="flex justify-between items-start mb-3">
          <div className="flex-1">
            <h3 className="font-amatic text-xl font-bold text-black">{user.name}</h3>
            <p className="text-gray-600 text-sm">{user.email}</p>
            {user.organizationName && (
              <p className="text-gray-700 font-medium">{user.organizationName}</p>
            )}
          </div>
          <Badge className={getRoleBadgeColor(user.role)}>
            {getRoleDisplayName(user.role)}
          </Badge>
        </div>
        
        <div className="flex justify-between items-center">
          <span className="text-xs text-gray-500">
            Inscrit le {new Date(user.registrationDate).toLocaleDateString('fr-FR')}
          </span>
          
          {showActions && (
            <div className="flex gap-2">
              <Button
                size="sm"
                onClick={() => handleUserAction(user.id, 'approve')}
                disabled={isLoading}
                className="bg-green-500 hover:bg-green-600 text-white"
              >
                <CheckCircle className="w-4 h-4 mr-1" />
                Approuver
              </Button>
              <Button
                size="sm"
                variant="destructive"
                onClick={() => handleUserAction(user.id, 'reject')}
                disabled={isLoading}
              >
                <XCircle className="w-4 h-4 mr-1" />
                Rejeter
              </Button>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-blue via-white to-pastel-yellow p-4">
      {/* Header */}
      <div className="bg-white rounded-xl shadow-lg p-6 mb-6 border-4 border-dashed" style={{ borderColor: 'var(--lime-green)' }}>
        <div className="flex justify-between items-center">
          <div>
            <h1 className="font-amatic text-4xl font-bold text-black mb-2">
              🎭 Tableau de Bord Admin
            </h1>
            <p className="text-gray-600">Gérez les inscriptions et validez les profils</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 bg-lime-green px-4 py-2 rounded-full">
              <Users className="w-5 h-5" />
              <span className="font-bold">Admin</span>
            </div>
            <Button onClick={onSignOut} variant="outline" className="border-2">
              <LogOut className="w-4 h-4 mr-2" />
              Déconnexion
            </Button>
          </div>
        </div>
      </div>

      {/* Search */}
      <div className="bg-white rounded-xl shadow-lg p-4 mb-6">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
          <Input
            placeholder="Rechercher par nom, email ou organisation..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <Card className="bg-pastel-yellow border-2 border-dashed border-orange-300">
          <CardHeader className="pb-3">
            <CardTitle className="font-amatic text-xl">En Attente</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-orange-600">{pendingUsers.length}</div>
          </CardContent>
        </Card>
        
        <Card className="bg-green-100 border-2 border-dashed border-green-300">
          <CardHeader className="pb-3">
            <CardTitle className="font-amatic text-xl">Approuvés</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-600">{approvedUsers.length}</div>
          </CardContent>
        </Card>
        
        <Card className="bg-red-100 border-2 border-dashed border-red-300">
          <CardHeader className="pb-3">
            <CardTitle className="font-amatic text-xl">Rejetés</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-red-600">{rejectedUsers.length}</div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <div className="bg-white rounded-xl shadow-lg">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="p-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="users" className="font-amatic text-lg">
              <Users className="w-4 h-4 mr-2" />
              Utilisateurs
            </TabsTrigger>
            <TabsTrigger value="schools" className="font-amatic text-lg">
              <School className="w-4 h-4 mr-2" />
              Écoles ({schoolStats.totalSchools})
            </TabsTrigger>
            <TabsTrigger value="analytics" className="font-amatic text-lg">
              <BarChart3 className="w-4 h-4 mr-2" />
              Statistiques
            </TabsTrigger>
            <TabsTrigger value="reports" className="font-amatic text-lg">
              <FileText className="w-4 h-4 mr-2" />
              Rapports
            </TabsTrigger>
          </TabsList>

          <TabsContent value="users" className="mt-6">
            <Tabs defaultValue="pending">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="pending" className="font-amatic text-lg">
                  En Attente ({pendingUsers.length})
                </TabsTrigger>
                <TabsTrigger value="approved" className="font-amatic text-lg">
                  Approuvés ({approvedUsers.length})
                </TabsTrigger>
                <TabsTrigger value="rejected" className="font-amatic text-lg">
                  Rejetés ({rejectedUsers.length})
                </TabsTrigger>
              </TabsList>

              <TabsContent value="pending" className="mt-6">
                <div className="space-y-4">
                  {isLoading ? (
                    <div className="text-center py-8">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-lime-green mx-auto"></div>
                      <p className="mt-2 text-gray-600">Chargement...</p>
                    </div>
                  ) : filterUsers(pendingUsers).length === 0 ? (
                    <div className="text-center py-8 text-gray-500">
                      <Users className="w-12 h-12 mx-auto mb-4 opacity-50" />
                      <p>Aucune inscription en attente</p>
                    </div>
                  ) : (
                    filterUsers(pendingUsers).map(user => (
                      <UserCard key={user.id} user={user} showActions />
                    ))
                  )}
                </div>
              </TabsContent>

              <TabsContent value="approved" className="mt-6">
                <div className="space-y-4">
                  {filterUsers(approvedUsers).length === 0 ? (
                    <div className="text-center py-8 text-gray-500">
                      <CheckCircle className="w-12 h-12 mx-auto mb-4 opacity-50" />
                      <p>Aucun utilisateur approuvé</p>
                    </div>
                  ) : (
                    filterUsers(approvedUsers).map(user => (
                      <UserCard key={user.id} user={user} />
                    ))
                  )}
                </div>
              </TabsContent>

              <TabsContent value="rejected" className="mt-6">
                <div className="space-y-4">
                  {filterUsers(rejectedUsers).length === 0 ? (
                    <div className="text-center py-8 text-gray-500">
                      <XCircle className="w-12 h-12 mx-auto mb-4 opacity-50" />
                      <p>Aucun utilisateur rejeté</p>
                    </div>
                  ) : (
                    filterUsers(rejectedUsers).map(user => (
                      <UserCard key={user.id} user={user} />
                    ))
                  )}
                </div>
              </TabsContent>
            </Tabs>
          </TabsContent>

          {/* Schools Tab */}
          <TabsContent value="schools" className="mt-6">
            <div className="space-y-6">
              {/* School Management Header */}
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="font-amatic text-2xl font-bold text-black">Gestion des Écoles</h3>
                  <p className="text-gray-600">Gérez les établissements scolaires et leurs informations</p>
                </div>
                <Button 
                  onClick={() => setShowAddSchoolModal(true)}
                  className="bg-lime-green hover:bg-lime-green/90 text-black font-amatic text-lg"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Ajouter École
                </Button>
              </div>

              {/* School Stats Cards */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <Card className="bg-blue-100 border-2 border-dashed border-blue-300">
                  <CardContent className="p-4">
                    <div className="flex items-center">
                      <School className="w-8 h-8 text-blue-600 mr-3" />
                      <div>
                        <p className="text-sm text-blue-600 font-medium">Total Écoles</p>
                        <p className="text-2xl font-bold text-blue-700">{schoolStats.totalSchools}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
                
                <Card className="bg-green-100 border-2 border-dashed border-green-300">
                  <CardContent className="p-4">
                    <div className="flex items-center">
                      <CheckCircle className="w-8 h-8 text-green-600 mr-3" />
                      <div>
                        <p className="text-sm text-green-600 font-medium">Actives</p>
                        <p className="text-2xl font-bold text-green-700">{schoolStats.activeSchools}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
                
                <Card className="bg-yellow-100 border-2 border-dashed border-yellow-300">
                  <CardContent className="p-4">
                    <div className="flex items-center">
                      <AlertCircle className="w-8 h-8 text-yellow-600 mr-3" />
                      <div>
                        <p className="text-sm text-yellow-600 font-medium">En Attente</p>
                        <p className="text-2xl font-bold text-yellow-700">{schoolStats.pendingVerification}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
                
                <Card className="bg-purple-100 border-2 border-dashed border-purple-300">
                  <CardContent className="p-4">
                    <div className="flex items-center">
                      <GraduationCap className="w-8 h-8 text-purple-600 mr-3" />
                      <div>
                        <p className="text-sm text-purple-600 font-medium">Total Élèves</p>
                        <p className="text-2xl font-bold text-purple-700">{schoolStats.totalStudents}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* School Filters and Search */}
              <div className="flex flex-col md:flex-row gap-4">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <Input
                    placeholder="Rechercher par nom d'école, ville, directeur..."
                    value={schoolSearchTerm}
                    onChange={(e) => setSchoolSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
                <div className="flex gap-2">
                  <Button
                    variant={selectedSchoolFilter === 'all' ? 'default' : 'outline'}
                    onClick={() => setSelectedSchoolFilter('all')}
                    size="sm"
                  >
                    Toutes
                  </Button>
                  <Button
                    variant={selectedSchoolFilter === 'public' ? 'default' : 'outline'}
                    onClick={() => setSelectedSchoolFilter('public')}
                    size="sm"
                  >
                    Publiques
                  </Button>
                  <Button
                    variant={selectedSchoolFilter === 'private' ? 'default' : 'outline'}
                    onClick={() => setSelectedSchoolFilter('private')}
                    size="sm"
                  >
                    Privées
                  </Button>
                  <Button
                    variant={selectedSchoolFilter === 'verified' ? 'default' : 'outline'}
                    onClick={() => setSelectedSchoolFilter('verified')}
                    size="sm"
                  >
                    Vérifiées
                  </Button>
                  <Button
                    variant={selectedSchoolFilter === 'pending' ? 'default' : 'outline'}
                    onClick={() => setSelectedSchoolFilter('pending')}
                    size="sm"
                  >
                    En Attente
                  </Button>
                </div>
              </div>

              {/* Schools List */}
              <div className="space-y-4">
                {schools.filter(school => {
                  const matchesSearch = !schoolSearchTerm || 
                    school.name.toLowerCase().includes(schoolSearchTerm.toLowerCase()) ||
                    school.address.toLowerCase().includes(schoolSearchTerm.toLowerCase()) ||
                    (school.principalName && school.principalName.toLowerCase().includes(schoolSearchTerm.toLowerCase()));
                  
                  const matchesFilter = selectedSchoolFilter === 'all' ||
                    (selectedSchoolFilter === 'public' && school.type === 'public') ||
                    (selectedSchoolFilter === 'private' && school.type === 'private') ||
                    (selectedSchoolFilter === 'verified' && school.verificationStatus === 'verified') ||
                    (selectedSchoolFilter === 'pending' && school.verificationStatus === 'pending');
                  
                  return matchesSearch && matchesFilter;
                }).map(school => (
                  <Card key={school.id} className="border-2 border-dashed border-gray-200 hover:border-lime-green transition-colors">
                    <CardContent className="p-6">
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-3">
                            <div className="w-12 h-12 bg-lime-green/20 rounded-full flex items-center justify-center">
                              <School className="w-6 h-6 text-lime-green" />
                            </div>
                            <div>
                              <h4 className="font-amatic text-xl font-bold text-black">{school.name}</h4>
                              <div className="flex items-center gap-2">
                                <Badge className={school.type === 'public' ? 'bg-blue-100 text-blue-800' : 'bg-purple-100 text-purple-800'}>
                                  {school.type === 'public' ? 'École Publique' : 'École Privée'}
                                </Badge>
                                <Badge className={
                                  school.verificationStatus === 'verified' ? 'bg-green-100 text-green-800' :
                                  school.verificationStatus === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                                  'bg-red-100 text-red-800'
                                }>
                                  {school.verificationStatus === 'verified' ? 'Vérifiée' :
                                   school.verificationStatus === 'pending' ? 'En Attente' : 'Rejetée'}
                                </Badge>
                              </div>
                            </div>
                          </div>
                          
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                            <div className="flex items-center text-gray-600">
                              <MapPin className="w-4 h-4 mr-2" />
                              {school.address}
                            </div>
                            {school.phone && (
                              <div className="flex items-center text-gray-600">
                                <Phone className="w-4 h-4 mr-2" />
                                {school.phone}
                              </div>
                            )}
                            {school.email && (
                              <div className="flex items-center text-gray-600">
                                <Mail className="w-4 h-4 mr-2" />
                                {school.email}
                              </div>
                            )}
                            {school.principalName && (
                              <div className="flex items-center text-gray-600">
                                <Users className="w-4 h-4 mr-2" />
                                Directeur: {school.principalName}
                              </div>
                            )}
                            {school.studentCount && (
                              <div className="flex items-center text-gray-600">
                                <GraduationCap className="w-4 h-4 mr-2" />
                                {school.studentCount} élèves
                              </div>
                            )}
                            {school.teacherCount && (
                              <div className="flex items-center text-gray-600">
                                <Users className="w-4 h-4 mr-2" />
                                {school.teacherCount} enseignants
                              </div>
                            )}
                          </div>
                        </div>
                        
                        <div className="flex gap-2 ml-4">
                          <Button size="sm" variant="outline" onClick={() => setEditingSchool(school)}>
                            <Eye className="w-4 h-4" />
                          </Button>
                          <Button size="sm" variant="outline" onClick={() => setEditingSchool(school)}>
                            <Edit className="w-4 h-4" />
                          </Button>
                          {school.verificationStatus === 'pending' && (
                            <>
                              <Button size="sm" className="bg-green-500 hover:bg-green-600 text-white">
                                <CheckCircle className="w-4 h-4" />
                              </Button>
                              <Button size="sm" variant="destructive">
                                <XCircle className="w-4 h-4" />
                              </Button>
                            </>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </TabsContent>

          {/* Analytics Tab */}
          <TabsContent value="analytics" className="mt-6">
            <div className="space-y-6">
              <h3 className="font-amatic text-2xl font-bold text-black">Statistiques et Analyses</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="font-amatic text-xl">Répartition des Écoles</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex justify-between items-center">
                        <span>Écoles Publiques</span>
                        <div className="flex items-center gap-2">
                          <div className="w-4 h-4 bg-blue-500 rounded"></div>
                          <span className="font-bold">{schoolStats.publicSchools}</span>
                        </div>
                      </div>
                      <div className="flex justify-between items-center">
                        <span>Écoles Privées</span>
                        <div className="flex items-center gap-2">
                          <div className="w-4 h-4 bg-purple-500 rounded"></div>
                          <span className="font-bold">{schoolStats.privateSchools}</span>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardHeader>
                    <CardTitle className="font-amatic text-xl">Effectifs Totaux</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="text-center">
                        <div className="text-3xl font-bold text-lime-green">{schoolStats.totalStudents}</div>
                        <p className="text-gray-600">Élèves inscrits</p>
                      </div>
                      <div className="text-center">
                        <div className="text-3xl font-bold text-blue-600">{schoolStats.totalTeachers}</div>
                        <p className="text-gray-600">Enseignants</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>

          {/* Reports Tab */}
          <TabsContent value="reports" className="mt-6">
            <div className="space-y-6">
              <h3 className="font-amatic text-2xl font-bold text-black">Rapports et Exports</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="font-amatic text-xl">Exporter les Données</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <Button className="w-full" variant="outline">
                      <Download className="w-4 h-4 mr-2" />
                      Exporter Liste des Écoles (CSV)
                    </Button>
                    <Button className="w-full" variant="outline">
                      <Download className="w-4 h-4 mr-2" />
                      Exporter Utilisateurs (CSV)
                    </Button>
                    <Button className="w-full" variant="outline">
                      <FileText className="w-4 h-4 mr-2" />
                      Rapport Mensuel (PDF)
                    </Button>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardHeader>
                    <CardTitle className="font-amatic text-xl">Importer des Données</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <Button className="w-full" variant="outline">
                      <Upload className="w-4 h-4 mr-2" />
                      Importer Écoles (CSV)
                    </Button>
                    <Button className="w-full" variant="outline">
                      <Upload className="w-4 h-4 mr-2" />
                      Importer Utilisateurs (CSV)
                    </Button>
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}