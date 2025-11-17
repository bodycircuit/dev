
import React, { useState, useEffect, useCallback } from 'react';
import ClientSidebar from './components/ClientSidebar';
import ClientDashboard from './components/ClientDashboard';
import ProgramBuilder from './components/ProgramBuilder';
import HabitBuilder from './components/HabitBuilder';
import ProfilePage from './components/ProfilePage';
import AddUserModal from './components/AddUserModal';
import FoodSourceModal from './components/FoodSourceModal';
import LoginPage from './components/LoginPage';
import RegistrationPage from './components/RegistrationPage';
import ClientOnboarding from './components/ClientOnboarding';
import ForgotPasswordPage from './components/ForgotPasswordPage';
import ClientProfileCompletionPage from './components/ClientProfileCompletionPage';
import ClientSummaryReviewPage from './components/ClientSummaryReviewPage';
import ClientFacingDashboard from './components/ClientFacingDashboard';
import { Client, Program, Habit, WorkoutTemplate, ClientSchedule, DayOfWeek, User, UserRole, ClientData, MealEntry, ActivityEntry, ClientMetric, ProgressPhoto, WorkoutFeedback } from './types';
import { getClients, getPrograms, assignProgramToClient as apiAssignProgram, getHabits, assignHabitsToClients as apiAssignHabits, updateClientGoals as apiUpdateClientGoals, getWorkoutTemplates, updateClientSchedule as apiUpdateClientSchedule, updateWeekStartDay as apiUpdateWeekStartDay, getCurrentUser, updateCurrentUser as apiUpdateCurrentUser, addNewUser as apiAddNewUser, login, registerClient, requestPasswordReset, changePassword, submitClientOnboarding as apiSubmitOnboarding, getClientData, logClientMeal as apiLogMeal, logClientActivity as apiLogActivity, logClientBodyStat as apiLogClientBodyStat, updateClientProfile as apiUpdateClientProfile, deleteClientAccount as apiDeleteClientAccount, logClientProgressPhoto as apiLogProgressPhoto, logClientWorkoutFeedback as apiLogWorkoutFeedback } from './services/apiService';

interface ClientGoals {
    dailyCalorieGoal?: number;
    dailyProteinGoalG?: number;
    dailyFatGoalG?: number;
    dailyFiberGoalG?: number;
}

type AppState = 'login' | 'register' | 'coach_dashboard' | 'client_onboarding' | 'forgot_password' | 'client_summary_review' | 'client_profile_completion' | 'client_dashboard';

const App: React.FC = () => {
    const [appState, setAppState] = useState<AppState>('client_dashboard');
    const [loggedInUser, setLoggedInUser] = useState<User | Client | null>({
        id: 1, 
        firstName: 'Jane', 
        lastName: 'Doe', 
        email: 'jane.doe@example.com', 
        dob: '1990-05-15', 
        gender: 'Female', 
        heightCm: 165, 
        currentWeightKg: 68, 
        status: 'active', 
        avatarUrl: 'https://i.pravatar.cc/150?u=jane_doe', 
        assignedProgramId: 1, 
        schedule: {
            1: { Monday: { workoutTemplateId: 1, habitIds: [1,2] }, Tuesday: { workoutTemplateId: 2, habitIds: [1] } , Wednesday: { workoutTemplateId: 1, habitIds: [1,2] }, Thursday: { workoutTemplateId: 2, habitIds: [1] }, Friday: { workoutTemplateId: 1, habitIds: [1,2] }, Saturday: { workoutTemplateId: 2, habitIds: [1] }, Sunday: { workoutTemplateId: 1, habitIds: [1] } },
        },
        dailyCalorieGoal: 2000, 
        dailyProteinGoalG: 140, 
        dailyFatGoalG: 65, 
        dailyFiberGoalG: 30, 
        weekStartsOn: 'Monday',
        createdAt: new Date().toISOString(),
        onboardingFitnessLevel: 'intermediate',
        lifestyleNotes: "Works a desk job, 9-5. Tries to walk during lunch break. Enjoys hiking on weekends but finds it hard to make time. Main goal is to build a consistent routine and feel stronger. Enjoys cooking but often defaults to takeout during busy weeks.",
        medicalHistory: "No major injuries. Reports some lower back stiffness after long periods of sitting. Takes a daily multivitamin and Vitamin D. No known allergies. Had wisdom teeth removed in 2015.",
    });

    const [clients, setClients] = useState<Client[]>([]);
    const [programs, setPrograms] = useState<Program[]>([]);
    const [habits, setHabits] = useState<Habit[]>([]);
    const [workoutTemplates, setWorkoutTemplates] = useState<WorkoutTemplate[]>([]);
    const [clientData, setClientData] = useState<ClientData | null>(null);
    const [clientDateRange, setClientDateRange] = useState<number>(14);
    
    const [selectedClientId, setSelectedClientId] = useState<number | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(true);
    const [view, setView] = useState<'dashboard' | 'programBuilder' | 'habitBuilder' | 'profile'>('dashboard');
    const [viewingProgramId, setViewingProgramId] = useState<number | null>(null);
    
    const [isAddUserModalOpen, setIsAddUserModalOpen] = useState(false);
    const [foodSourceModalNutrient, setFoodSourceModalNutrient] = useState<string | null>(null);

    const isCoach = loggedInUser && 'roles' in loggedInUser && (loggedInUser.roles.includes('Coach') || loggedInUser.roles.includes('Admin'));

    const fetchSharedData = useCallback(async () => {
        const [programData, habitData, templateData] = await Promise.all([
            getPrograms(),
            getHabits(),
            getWorkoutTemplates(),
        ]);
        setPrograms(programData);
        setHabits(habitData);
        setWorkoutTemplates(templateData);
    }, []);

    const fetchDataForCoach = useCallback(async () => {
        setIsLoading(true);
        try {
            await fetchSharedData();
            const clientData = await getClients();
            setClients(clientData);
            if (clientData.length > 0 && !selectedClientId) {
                const activeClient = clientData.find(c => c.status === 'active');
                setSelectedClientId(activeClient ? activeClient.id : clientData[0].id);
            }
        } catch (error) {
            console.error("Failed to fetch initial coach data:", error);
        } finally {
            setIsLoading(false);
        }
    }, [selectedClientId, fetchSharedData]);
    
    const fetchDataForClient = useCallback(async (clientId: number) => {
        setIsLoading(true);
        try {
            await fetchSharedData();
            const data = await getClientData(clientId, clientDateRange);
            setClientData(data);
        } catch (error) {
            console.error("Failed to fetch client data:", error);
        } finally {
            setIsLoading(false);
        }
    }, [fetchSharedData, clientDateRange]);

    useEffect(() => {
        if (appState === 'coach_dashboard' && isCoach) {
            fetchDataForCoach();
        } else if (appState === 'client_dashboard' && loggedInUser && !isCoach) {
             fetchDataForClient(loggedInUser.id);
        } else {
             setIsLoading(false);
        }
    }, [appState, isCoach, loggedInUser, fetchDataForCoach, fetchDataForClient, clientDateRange]);
    
    const selectedClient = clients.find(c => c.id === selectedClientId);

    const handleLogin = async (email: string, pass: string) => {
        try {
            const user = await login(email, pass);
            if (user) {
                setLoggedInUser(user);
                if ('roles' in user && (user.roles.includes('Admin') || user.roles.includes('Coach'))) {
                    setAppState('coach_dashboard');
                } else {
                    const clientUser = user as Client;
                    
                    if (clientUser.createdAt) {
                        const createdAt = new Date(clientUser.createdAt);
                        const now = new Date();
                        const diffTime = Math.abs(now.getTime() - createdAt.getTime());
                        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
                        const defaultRange = diffDays <= 14 ? 7 : 14;
                        setClientDateRange(defaultRange);
                    }

                    if (!clientUser.onboardingFitnessLevel) {
                        setAppState('client_onboarding');
                    } else if (clientUser.lifestyleNotes === undefined) {
                        setAppState('client_summary_review');
                    } else if (!clientUser.heightCm || clientUser.heightCm === 0) {
                        setAppState('client_profile_completion');
                    }
                    else {
                         setAppState('client_dashboard');
                    }
                }
            } else {
                alert("Login failed!");
            }
        } catch (error) {
            console.error(error);
            alert("Login failed!");
        }
    };

    const handleRegister = async (userData: Omit<Client, 'id' | 'status' | 'avatarUrl' | 'schedule' | 'weekStartsOn' | 'createdAt' | 'updatedAt'>) => {
        try {
            const newUser = await registerClient(userData);
            setLoggedInUser(newUser);
            setAppState('client_onboarding');
        } catch (error) {
            console.error(error);
            alert("Registration Failed");
        }
    };
    
    const handleLogout = () => {
        setLoggedInUser(null);
        setClientData(null);
        setAppState('login');
    };

    const handleRequestReset = async (email: string) => {
        try {
            await requestPasswordReset(email);
        } catch (error) {
            console.error("Failed to request password reset", error);
        }
    };

    const handleChangePassword = async (currentPass: string, newPass: string) => {
        if (!loggedInUser) return;
        try {
            await changePassword(loggedInUser.id, currentPass, newPass);
            alert("Password changed successfully!");
        } catch (error) {
            console.error("Failed to change password:", error);
            alert(`Error: ${error instanceof Error ? error.message : 'An unknown error occurred'}`);
        }
    };

    const handleSubmitOnboarding = async (clientId: number, data: any) => {
        try {
            const updatedClient = await apiSubmitOnboarding(clientId, data);
            setLoggedInUser(updatedClient);
            // Also update the main clients list if coach is logged in somehow, though unlikely in this flow
            setClients(prev => prev.map(c => c.id === clientId ? updatedClient : c));
            setAppState('client_summary_review');
        } catch (error) {
            console.error("Failed to submit onboarding data:", error);
            alert("There was an error submitting your information. Please try again.");
            throw error;
        }
    };

    const handleSummaryReviewSave = async (clientId: number, notes: { lifestyleNotes: string; medicalHistory: string }) => {
        try {
            const updatedClient = await apiUpdateClientGoals(clientId, notes);
            setLoggedInUser(updatedClient);
            setAppState('client_profile_completion');
        } catch (error) {
            console.error("Failed to save summary review data:", error);
            alert("There was an error saving your summary. Please try again.");
        }
    };

    const handleProfileCompletionSave = async (clientId: number, profileData: Partial<Client>) => {
        try {
            const updatedClient = await apiUpdateClientGoals(clientId, profileData);
            setLoggedInUser(updatedClient);
            setAppState('client_dashboard');
        } catch (error) {
            console.error("Failed to save profile completion data:", error);
            alert("There was an error saving your profile. Please try again.");
        }
    };
    
    const handleUpdateClientProfile = async (clientId: number, profileData: Partial<Client>) => {
        try {
            const updatedClient = await apiUpdateClientProfile(clientId, profileData);
            setLoggedInUser(updatedClient);
            await fetchDataForClient(clientId); // Refetch data
            alert("Profile updated successfully!");
        } catch (error) {
            console.error("Failed to save profile data:", error);
            alert("There was an error saving your profile. Please try again.");
        }
    };

    const handleDeleteClientAccount = async (clientId: number) => {
        try {
            await apiDeleteClientAccount(clientId);
            alert("Account deleted successfully.");
            handleLogout();
        } catch (error) {
            console.error("Failed to delete account:", error);
            alert("There was an error deleting your account. Please try again.");
        }
    };


    const handleClientSelect = (id: number) => {
        setSelectedClientId(id);
        setViewingProgramId(null);
        setView('dashboard'); 
    };

    const handleClientStatusChange = (clientId: number, newStatus: 'active' | 'archived') => {
        setClients(prevClients =>
            prevClients.map(client =>
                client.id === clientId ? { ...client, status: newStatus } : client
            )
        );
    };
    
    const handleViewProgram = (programId: number) => {
        setViewingProgramId(programId);
        setView('programBuilder');
    };
    
    const handleAssignProgram = async (clientIds: number[], programId: number) => {
        try {
            await apiAssignProgram(clientIds, programId);
            const updatedClients = await getClients();
            setClients(updatedClients);
        } catch (error) {
            console.error("Failed to assign program:", error);
        }
    };
    
    const handleAssignHabits = async (clientIds: number[], habit: Habit, days: DayOfWeek[]) => {
        try {
            await apiAssignHabits(clientIds, habit, days);
            const updatedClients = await getClients();
            setClients(updatedClients);
            alert(`Assigned habit "${habit.name}" to ${clientIds.length} client(s).`);
        } catch (error) {
            console.error("Failed to assign habit:", error);
        }
    };

    const handleUpdateClientGoals = async (clientId: number, goals: ClientGoals) => {
        try {
            const updatedClient = await apiUpdateClientGoals(clientId, goals);
            setClients(prevClients =>
                prevClients.map(client =>
                    client.id === clientId ? updatedClient : client
                )
            );
        } catch (error) {
            console.error("Failed to update client goals:", error);
        }
    };
    
    const handleUpdateClientSchedule = async (clientId: number, newSchedule: ClientSchedule) => {
         try {
            const updatedClient = await apiUpdateClientSchedule(clientId, newSchedule);
            setClients(prevClients =>
                prevClients.map(client =>
                    client.id === clientId ? updatedClient : client
                )
            );
        } catch (error) {
            console.error("Failed to update client schedule:", error);
        }
    };

    const handleUpdateWeekStartDay = async (clientId: number, weekStartsOn: DayOfWeek) => {
        try {
            const updatedClient = await apiUpdateWeekStartDay(clientId, weekStartsOn);
            setClients(prevClients =>
                prevClients.map(client =>
                    client.id === clientId ? updatedClient : client
                )
            );
        } catch (error) {
            console.error("Failed to update week start day:", error);
        }
    };
    
    const handleUpdateCurrentUser = async (updatedUser: User) => {
        if (!loggedInUser || !isCoach) return;
        try {
            const savedUser = await apiUpdateCurrentUser(updatedUser);
            setLoggedInUser(savedUser);
            setView('dashboard');
        } catch (error) {
            console.error("Failed to update user:", error);
        }
    };
    
    const handleAddNewUser = async (userData: { firstName: string; lastName: string; email: string; role: UserRole; }) => {
        try {
            await apiAddNewUser(userData);
            if (userData.role === 'Client') {
                const updatedClients = await getClients();
                setClients(updatedClients);
            }
            setIsAddUserModalOpen(false);
        } catch (error) {
            console.error("Failed to add new user:", error);
        }
    };

    const handleLogMeal = async (meal: Omit<MealEntry, 'id' | 'clientId'>) => {
        if (!loggedInUser || isCoach) return;
        try {
            await apiLogMeal(loggedInUser.id, meal);
            await fetchDataForClient(loggedInUser.id); // Refetch data to update summaries
        } catch (error) {
            console.error("Failed to log meal:", error);
            alert("There was an error logging your meal. Please try again.");
        }
    };

    const handleLogActivity = async (activity: Omit<ActivityEntry, 'id' | 'clientId'>) => {
        if (!loggedInUser || isCoach) return;
        try {
            await apiLogActivity(loggedInUser.id, activity);
            await fetchDataForClient(loggedInUser.id);
        } catch (error) {
            console.error("Failed to log activity:", error);
            alert("There was an error logging your activity. Please try again.");
        }
    };

    const handleLogBodyStat = async (stats: Partial<ClientMetric> & { date: string }) => {
        if (!loggedInUser || isCoach) return;
        try {
            await apiLogClientBodyStat(loggedInUser.id, stats);
            await fetchDataForClient(loggedInUser.id);
        } catch (error) {
            console.error("Failed to log body stats:", error);
            alert("There was an error logging your stats. Please try again.");
        }
    };

    const handleLogProgressPhoto = async (photoData: { date: string; caption?: string; imageData: string }) => {
        if (!loggedInUser || isCoach) return;
        try {
            await apiLogProgressPhoto(loggedInUser.id, photoData);
            await fetchDataForClient(loggedInUser.id);
        } catch (error) {
            console.error("Failed to log progress photo:", error);
            alert("There was an error logging your photo. Please try again.");
        }
    };

    const handleLogWorkoutFeedback = async (feedback: Omit<WorkoutFeedback, 'id'>) => {
        if (!loggedInUser || isCoach) return;
        try {
            await apiLogWorkoutFeedback(loggedInUser.id, feedback);
            await fetchDataForClient(loggedInUser.id);
        } catch (error) {
            console.error("Failed to log workout feedback:", error);
            alert("There was an error logging your feedback. Please try again.");
        }
    };

    const handleToggleHabitCompletion = async (habitId: number, date: string) => {
        if (!loggedInUser || isCoach || !clientData) return;

        // Store the original state for potential rollback
        const originalClientData = JSON.parse(JSON.stringify(clientData));

        // Optimistically update the UI state immediately
        const newClientData = JSON.parse(JSON.stringify(clientData));
        let metricForDay = newClientData.metrics.find((m: ClientMetric) => m.date === date);

        if (!metricForDay) {
            metricForDay = { date, completedHabitIds: [] };
            newClientData.metrics.push(metricForDay);
        }

        const completedHabits = metricForDay.completedHabitIds || [];
        const isCompleted = completedHabits.includes(habitId);

        if (isCompleted) {
            metricForDay.completedHabitIds = completedHabits.filter((id: number) => id !== habitId);
        } else {
             if (!Array.isArray(metricForDay.completedHabitIds)) {
                metricForDay.completedHabitIds = [];
            }
            metricForDay.completedHabitIds.push(habitId);
        }

        setClientData(newClientData);

        // API call in the background
        try {
            const newCompletedHabits = metricForDay.completedHabitIds;
            await apiLogClientBodyStat(loggedInUser.id, { date, completedHabitIds: newCompletedHabits });
        } catch (error) {
            console.error("Failed to toggle habit completion:", error);
            alert("There was an error updating your habit. Please try again.");
            // Rollback on failure
            setClientData(originalClientData);
        }
    };

    const handleShowFoodSource = (nutrient: string) => {
        setFoodSourceModalNutrient(nutrient);
    };

    const renderCoachContent = () => {
        if (isLoading) {
            return (
                <div className="flex items-center justify-center h-full">
                    Loading Coach Console...
                </div>
            );
        }

        switch (view) {
            case 'programBuilder':
                return <ProgramBuilder 
                    initialSelectedProgramId={viewingProgramId}
                    clients={clients.filter(c => c.status === 'active')}
                    onAssignProgram={handleAssignProgram}
                />;
            case 'habitBuilder':
                return <HabitBuilder
                    habits={habits}
                    clients={clients.filter(c => c.status === 'active')}
                    onAssignHabits={handleAssignHabits}
                />;
            case 'profile':
                 return loggedInUser && isCoach ? (
                    <ProfilePage
                        user={loggedInUser as User}
                        onSave={handleUpdateCurrentUser}
                        onBack={() => setView('dashboard')}
                        clients={clients}
                        onPasswordChange={handleChangePassword}
                    />
                ) : null;
            case 'dashboard':
            default:
                return selectedClient ? (
                    <ClientDashboard 
                        client={selectedClient} 
                        programs={programs}
                        habits={habits}
                        workoutTemplates={workoutTemplates}
                        onViewProgram={handleViewProgram}
                        onUpdateClientGoals={handleUpdateClientGoals}
                        onUpdateSchedule={handleUpdateClientSchedule}
                        onUpdateWeekStartDay={handleUpdateWeekStartDay}
                        onShowFoodSource={handleShowFoodSource}
                    />
                ) : (
                    <div className="flex items-center justify-center h-full">
                        <p>Select a client to view their dashboard.</p>
                    </div>
                );
        }
    }
    
    const renderApp = () => {
        const defaultLogin = <LoginPage onLogin={handleLogin} onNavigateToRegister={() => setAppState('register')} onNavigateToForgotPassword={() => setAppState('forgot_password')} />;

        switch(appState) {
            case 'login':
                return defaultLogin;
            case 'register':
                return <RegistrationPage onRegister={handleRegister} onNavigateToLogin={() => setAppState('login')} />;
             case 'forgot_password':
                return <ForgotPasswordPage onRequestReset={handleRequestReset} onNavigateToLogin={() => setAppState('login')} />;
            case 'coach_dashboard':
                return (
                    <div className="flex h-screen font-sans">
                        <ClientSidebar
                            clients={clients}
                            selectedClientId={selectedClientId}
                            onClientSelect={handleClientSelect}
                            onClientStatusChange={handleClientStatusChange}
                            currentView={view}
                            onSetView={setView}
                            currentUser={isCoach ? loggedInUser as User : null}
                            onAddUserClick={() => setIsAddUserModalOpen(true)}
                            onLogout={handleLogout}
                        />
                        <main className="flex-1 overflow-y-auto bg-bc-bg text-bc-ink p-4 sm:p-6 lg:p-8">
                            {renderCoachContent()}
                        </main>
                    </div>
                );
            case 'client_onboarding':
                 return loggedInUser ? <ClientOnboarding client={loggedInUser as Client} onSubmit={handleSubmitOnboarding} /> : defaultLogin;
            case 'client_summary_review':
                 return loggedInUser ? <ClientSummaryReviewPage client={loggedInUser as Client} onSave={handleSummaryReviewSave} /> : defaultLogin;
            case 'client_profile_completion':
                return loggedInUser ? <ClientProfileCompletionPage client={loggedInUser as Client} onSave={handleProfileCompletionSave} /> : defaultLogin;
            case 'client_dashboard':
                 if (isLoading || !clientData) return <div className="text-center p-10">Loading client dashboard...</div>;
                 return loggedInUser ? (
                    <ClientFacingDashboard
                        client={loggedInUser as Client}
                        clientData={clientData}
                        programs={programs}
                        habits={habits}
                        workoutTemplates={workoutTemplates}
                        onLogout={handleLogout}
                        clientDateRange={clientDateRange}
                        onClientDateRangeChange={setClientDateRange}
                        onLogMeal={handleLogMeal}
                        onLogActivity={handleLogActivity}
                        onLogBodyStat={handleLogBodyStat}
                        onLogProgressPhoto={handleLogProgressPhoto}
                        onUpdateProfile={handleUpdateClientProfile}
                        onChangePassword={handleChangePassword}
                        onDeleteAccount={handleDeleteClientAccount}
                        onLogWorkoutFeedback={handleLogWorkoutFeedback}
                        onToggleHabit={handleToggleHabitCompletion}
                     />
                 ) : defaultLogin;
            default:
                 return defaultLogin;
        }
    };


    return (
        <>
            {renderApp()}
            
            {isAddUserModalOpen && (
                <AddUserModal
                    onClose={() => setIsAddUserModalOpen(false)}
                    onSave={handleAddNewUser}
                />
            )}
            {foodSourceModalNutrient && (
                <FoodSourceModal
                    nutrient={foodSourceModalNutrient}
                    onClose={() => setFoodSourceModalNutrient(null)}
                />
            )}
        </>
    );
};

export default App;
