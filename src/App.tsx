import React, { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  LogOut, 
  Plus, 
  Trash2, 
  CheckCircle2, 
  Clock, 
  User as UserIcon, 
  Shield, 
  LayoutDashboard,
  Users as UsersIcon,
  CheckSquare,
  Bell,
  X,
  Search,
  Filter,
  AlertCircle,
  TrendingUp,
  Calendar,
  Tag,
  Flag,
  Download,
  FilterX,
  LayoutGrid,
  List as ListIcon,
  Eye,
  EyeOff,
  UserCog,
  MessageSquare,
  Send,
  Sparkles
} from "lucide-react";
import { User, Task, Role, Priority, AppNotification } from "./types";
import { api, getRelativeUrl } from "./services/api";

let idCounter = 0;
const generateId = (): string => {
  idCounter++;
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    try {
      return crypto.randomUUID();
    } catch (e) {
      // ignore context security limits and fallback below
    }
  }
  return `id_${Date.now()}_${idCounter}_${Math.random().toString(36).substring(2, 9)}`;
};

const deduplicate = <T extends { id: string }>(arr: T[]): T[] => {
  const seen = new Set();
  return arr.filter(item => {
    if (!item || !item.id || seen.has(item.id)) return false;
    seen.add(item.id);
    return true;
  });
};

// --- Components ---

const NotificationPanel = ({
  notifications,
  onClose,
  onMarkRead,
  onClearAll
}: {
  notifications: AppNotification[];
  onClose: () => void;
  onMarkRead: (id: string) => void;
  onClearAll: () => void;
}) => (
  <motion.div
    initial={{ opacity: 0, x: 300 }}
    animate={{ opacity: 1, x: 0 }}
    exit={{ opacity: 0, x: 300 }}
    className="fixed right-0 top-0 h-screen w-80 bg-white shadow-2xl z-[60] border-l border-slate-200 flex flex-col"
  >
    <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
      <div className="flex items-center gap-2">
        <Bell size={20} className="text-indigo-600" />
        <h2 className="font-bold text-slate-900">Notifications</h2>
      </div>
      <button onClick={onClose} className="p-1 hover:bg-slate-200 rounded-lg transition-colors">
        <X size={20} className="text-slate-500" />
      </button>
    </div>

    <div className="flex-grow overflow-y-auto p-2 space-y-2">
      {notifications.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-40 text-slate-400">
          <Bell size={32} className="mb-2 opacity-20" />
          <p className="text-sm">No new notifications</p>
        </div>
      ) : (
        deduplicate<AppNotification>(notifications).map(n => (
          <div 
            key={n.id} 
            className={`p-3 rounded-xl border transition-all ${n.isRead ? 'bg-white border-slate-100 opacity-60' : 'bg-indigo-50/50 border-indigo-100'}`}
            onClick={() => onMarkRead(n.id)}
          >
            <div className="flex justify-between items-start mb-1">
              <span className={`text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded ${
                n.type === 'assignment' ? 'bg-blue-100 text-blue-600' :
                n.type === 'completion' ? 'bg-emerald-100 text-emerald-600' : 'bg-slate-100 text-slate-600'
              }`}>
                {n.type}
              </span>
              <span className="text-[10px] text-slate-400 font-medium">
                {new Date(n.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
            <p className="text-xs font-bold text-slate-900 mb-0.5">{n.title}</p>
            <p className="text-[11px] text-slate-600 leading-relaxed">{n.message}</p>
          </div>
        ))
      )}
    </div>

    <div className="p-4 border-t border-slate-100 bg-slate-50/50">
      <button 
        onClick={onClearAll}
        className="w-full py-2 text-xs font-bold text-slate-500 hover:text-rose-500 transition-colors uppercase tracking-widest"
      >
        Clear All
      </button>
    </div>
  </motion.div>
);

// --- Components ---

const NotificationToast = ({ 
  message, 
  title,
  onClose 
}: { 
  message: string; 
  title?: string;
  onClose: () => void;
  key?: string; // Satisfy linter
}) => {
  const isError = title === "Error";
  const isSuccess = title === "Success";

  return (
    <motion.div
      initial={{ opacity: 0, y: 50, x: 20 }}
      animate={{ opacity: 1, y: 0, x: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className={`fixed bottom-6 right-6 z-[100] border shadow-2xl rounded-2xl p-4 flex items-center gap-4 max-w-sm ${
        isError 
          ? "bg-rose-50 border-rose-200 text-rose-900" 
          : isSuccess 
            ? "bg-emerald-50 border-emerald-200 text-emerald-950" 
            : "bg-white border-slate-200 text-slate-900"
      }`}
    >
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
        isError 
          ? "bg-rose-100 text-rose-600" 
          : isSuccess 
            ? "bg-emerald-100 text-emerald-600" 
            : "bg-indigo-100 text-indigo-600"
      }`}>
        {isError ? <AlertCircle size={20} /> : isSuccess ? <CheckCircle2 size={20} /> : <Bell size={20} />}
      </div>
      <div className="flex-grow pr-2">
        <p className={`text-xs font-bold uppercase tracking-wider ${
          isError ? "text-rose-500" : isSuccess ? "text-emerald-500" : "text-indigo-600"
        }`}>
          {title || "Notification"}
        </p>
        <p className="text-sm font-medium leading-tight mt-0.5">{message}</p>
      </div>
      <button 
        onClick={onClose}
        className={`p-1 rounded-lg transition-colors ${
          isError 
            ? "text-rose-400 hover:text-rose-600 hover:bg-rose-200/20" 
            : isSuccess 
              ? "text-emerald-400 hover:text-emerald-600 hover:bg-emerald-200/20" 
              : "text-slate-400 hover:text-slate-600 hover:bg-slate-100"
        }`}
      >
        <X size={16} />
      </button>
    </motion.div>
  );
};

const ErrorPopupModal = ({ 
  error, 
  onRetry, 
  onClose 
}: { 
  error: string; 
  onRetry: () => void; 
  onClose: () => void;
}) => (
  <AnimatePresence>
    {error && (
      <div className="fixed inset-0 z-[120] flex items-center justify-center p-4">
        {/* Backdrop overlay */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm"
          onClick={onClose}
        />
        
        {/* Dialog body */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          transition={{ type: "spring", duration: 0.4 }}
          className="bg-white rounded-3xl border border-slate-100 shadow-[0_24px_70px_rgba(15,23,42,0.15)] max-w-md w-full overflow-hidden relative z-10 p-6 flex flex-col items-center text-center"
        >
          {/* Circular Alert Icon */}
          <div className="w-16 h-16 bg-rose-50 border border-rose-100 rounded-2xl flex items-center justify-center text-rose-500 mb-5 relative">
            <AlertCircle size={32} />
            <span className="absolute -top-1 -right-1 flex h-3.5 w-3.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-rose-500"></span>
            </span>
          </div>

          <h3 className="text-xl font-bold text-slate-900 tracking-tight">
            Connection & Backend Alert
          </h3>
          <p className="text-sm text-slate-500 mt-2 max-w-xs leading-relaxed">
            The application encountered an issue communicating with the backend API service.
          </p>
          
          <div className="bg-slate-50/80 border border-slate-100/80 rounded-2xl p-4 w-full my-5 max-h-32 overflow-y-auto">
            <code className="text-xs font-mono text-rose-600 block text-left break-words select-all">
              {error}
            </code>
          </div>

          <div className="flex gap-3 w-full mt-1">
            <button
              onClick={onClose}
              className="flex-1 py-3 text-sm font-semibold text-slate-600 bg-slate-100/80 hover:bg-slate-200/80 active:scale-[0.98] transition-all rounded-xl cursor-pointer"
            >
              Dismiss
            </button>
            <button
              onClick={onRetry}
              className="flex-1 py-3 text-sm font-semibold text-white bg-rose-500 hover:bg-rose-600 active:scale-[0.98] shadow-md shadow-rose-500/10 hover:shadow-lg hover:shadow-rose-500/15 transition-all rounded-xl flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Clock size={16} />
              Try Again
            </button>
          </div>
        </motion.div>
      </div>
    )}
  </AnimatePresence>
);

const Button = ({ 
  children, 
  onClick, 
  variant = "primary", 
  className = "",
  type = "button"
}: { 
  children: React.ReactNode; 
  onClick?: () => void; 
  variant?: "primary" | "secondary" | "danger" | "success";
  className?: string;
  type?: "button" | "submit";
}) => {
  const variants = {
    primary: "bg-indigo-600 text-white hover:bg-indigo-700",
    secondary: "bg-slate-100 text-slate-700 hover:bg-slate-200",
    danger: "bg-rose-500 text-white hover:bg-rose-600",
    success: "bg-emerald-500 text-white hover:bg-emerald-600",
  };

  return (
    <motion.button
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      type={type}
      onClick={onClick}
      className={`px-4 py-2 rounded-xl font-medium transition-colors flex items-center justify-center gap-2 ${variants[variant]} ${className}`}
    >
      {children}
    </motion.button>
  );
};

const Input = ({ 
  label, 
  type = "text", 
  value, 
  onChange, 
  placeholder,
  required = false
}: { 
  label: string; 
  type?: string; 
  value: string; 
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  placeholder?: string;
  required?: boolean;
}) => (
  <div className="space-y-1">
    <label className="text-sm font-medium text-slate-600 ml-1">{label}</label>
    <input
      type={type}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      required={required}
      className="w-full px-4 py-2 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
    />
  </div>
);

const Card = ({ 
  children, 
  className = "", 
  onClick 
}: { 
  children: React.ReactNode; 
  className?: string; 
  onClick?: () => void;
  key?: string 
}) => (
  <div 
    onClick={onClick}
    className={`bg-white border border-slate-100 shadow-sm rounded-2xl p-6 ${className}`}
  >
    {children}
  </div>
);

// --- Main App ---

export default function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toastNotifications, setToastNotifications] = useState<{ id: string; message: string; title?: string }[]>([]);
  const [allNotifications, setAllNotifications] = useState<AppNotification[]>([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const prevTasksRef = React.useRef<Task[]>([]);

  // Login State
  const [loginUsername, setLoginUsername] = useState("");
  const [loginPassword, setLoginPassword] = useState("");

  // Admin Form States
  const [showUserForm, setShowUserForm] = useState(false);
  const [showTaskForm, setShowTaskForm] = useState(false);
  const [newUser, setNewUser] = useState({ 
    username: "", 
    password: "", 
    role: "User" as Role,
    officeLocation: "",
    department: ""
  });
  const [newTask, setNewTask] = useState({ 
    title: "", 
    description: "", 
    assignmentType: "individual" as "individual" | "office" | "department",
    assignedTo: "", 
    targetOffice: "",
    targetDepartment: "",
    deadline: "", 
    priority: "Medium" as Priority,
    category: "General"
  });
  
  const [showKPIs, setShowKPIs] = useState(true);
  const [showTeamSummary, setShowTeamSummary] = useState(true);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [editingUserOriginalId, setEditingUserOriginalId] = useState<string | null>(null);

  const startEditingUser = (user: User) => {
    setEditingUser({ ...user });
    setEditingUserOriginalId(user.id);
  };

  // Filter and Comment States
  const [taskFilter, setTaskFilter] = useState<"All" | "Pending" | "Completed">("All");
  const [priorityFilter, setPriorityFilter] = useState<"All" | Priority>("All");
  const [acceptanceFilter, setAcceptanceFilter] = useState<"All" | "Accepted" | "Unaccepted">("All");
  const [officeFilter, setOfficeFilter] = useState<string>("All");
  const [departmentFilter, setDepartmentFilter] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<"Newest" | "Deadline" | "Priority">("Newest");
  const [viewType, setViewType] = useState<"grid" | "table">("grid");
  const [showCommentModal, setShowCommentModal] = useState<string | null>(null);
  const [completionComment, setCompletionComment] = useState("");
  const [editingDeadline, setEditingDeadline] = useState<{ id: string; deadline: string } | null>(null);
  const [swRegistration, setSwRegistration] = useState<ServiceWorkerRegistration | null>(null);

  // AI Chat Bot States
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatMessage, setChatMessage] = useState("");
  const [chatHistory, setChatHistory] = useState<{ sender: "user" | "bot"; text: string }[]>([
    { sender: "bot", text: "Hello! I am TaskFlow Assistant, your AI helper. Ask me any questions about TaskFlow Pro features, workflows, administrative privileges, notifications, or troubleshooting!" }
  ]);
  const [isChatLoading, setIsChatLoading] = useState(false);

  const handleSendChatMessage = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!chatMessage.trim() || isChatLoading) return;

    const userText = chatMessage.trim();
    setChatMessage("");
    setChatHistory(prev => [...prev, { sender: "user", text: userText }]);
    setIsChatLoading(true);

    try {
      const historyPayload = chatHistory.map(h => ({
        role: h.sender === "user" ? "user" : "model",
        text: h.text
      }));

      const res = await fetch(getRelativeUrl("api/ai/chat"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: userText,
          history: historyPayload
        })
      });

      if (!res.ok) {
        throw new Error(await res.text());
      }

      const data = await res.json();
      setChatHistory(prev => [...prev, { sender: "bot", text: data.text || "I was unable to retrieve a response from the service." }]);
    } catch (err: any) {
      console.error("Chat error:", err);
      let errorMsg = "Sorry, I had trouble contacting the AI service. Please make sure the Gemini API key is configured correctly in key.json.";
      if (err.message) {
        try {
          const parsed = JSON.parse(err.message);
          if (parsed.error) errorMsg = `Error: ${parsed.error}`;
        } catch (_) {
          errorMsg = `Error: ${err.message}`;
        }
      }
      setChatHistory(prev => [...prev, { sender: "bot", text: errorMsg }]);
    } finally {
      setIsChatLoading(false);
    }
  };

  // Service Worker Registration
  useEffect(() => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('sw.js')
        .then(registration => {
          console.log('Service Worker registered with scope:', registration.scope);
          setSwRegistration(registration);
        })
        .catch(error => {
          console.error('Service Worker registration failed:', error);
        });
    }
  }, []);

  const loadData = useCallback(async (isPolling = false) => {
    try {
      const [fetchedUsers, fetchedTasks, fetchedNotifications] = await Promise.all([
        api.getUsers(),
        api.getTasks(),
        api.getNotifications()
      ]);
      
      setUsers(deduplicate(fetchedUsers));
      setTasks(deduplicate(fetchedTasks));
      setAllNotifications(deduplicate(fetchedNotifications || []));
      prevTasksRef.current = fetchedTasks;
    } catch (err: any) {
      console.error(err);
      if (!isPolling) {
        setError(`Failed to load data: ${err.message || 'Check your connection'}`);
      }
    }
  }, [currentUser]);

  const addToast = (message: string, title = "TaskFlow") => {
    const id = generateId();
    setToastNotifications(prev => [...prev, { id, message, title }]);

    // Browser notification
    if ("Notification" in window && Notification.permission === "granted") {
      try {
        const options = {
          body: message,
          icon: getRelativeUrl("app_icon.svg"),
          badge: getRelativeUrl("app_icon.svg"),
          vibrate: [100, 50, 100],
          data: { url: window.location.href }
        };

        if (swRegistration) {
          swRegistration.showNotification(title, options);
        } else {
          new Notification(title, options);
        }
      } catch (e) {
        console.error("Failed to show browser notification", e);
      }
    }

    setTimeout(() => {
      setToastNotifications(prev => prev.filter(n => n.id !== id));
    }, 5000);
  };

  const markNotificationAsRead = async (id: string) => {
    setAllNotifications(prev => {
      const updated = prev.map(n => n.id === id ? { ...n, isRead: true } : n);
      api.saveNotifications(updated);
      return updated;
    });
  };

  const clearAllNotifications = async () => {
    setAllNotifications([]);
    await api.saveNotifications([]);
  };

  const requestNotificationPermission = async () => {
    if ("Notification" in window) {
      const permission = await Notification.requestPermission();
      if (permission === 'granted') {
        addToast("Notifications enabled!", "Success");
      }
    }
  };

  // Polling for real-time updates
  useEffect(() => {
    if (!currentUser) return;

    const interval = setInterval(() => {
      loadData(true);
    }, 5000); // Poll every 5 seconds

    return () => clearInterval(interval);
  }, [currentUser, loadData]);

  useEffect(() => {
    const init = async () => {
      setLoading(true);
      await loadData();
      
      // Restore session
      const savedUser = localStorage.getItem("taskflow_user");
      if (savedUser) {
        try {
          setCurrentUser(JSON.parse(savedUser));
          requestNotificationPermission();
        } catch (e) {
          localStorage.removeItem("taskflow_user");
        }
      }
      
      setLoading(false);
    };
    init();
  }, []); // Run once on mount

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const user = users.find(u => u.username === loginUsername && u.password === loginPassword);
    if (user) {
      setCurrentUser(user);
      localStorage.setItem("taskflow_user", JSON.stringify(user));
      requestNotificationPermission();
      setError(null);
    } else {
      setError("Invalid username or password");
    }
  };

  const handleEditUser = async (updatedUser: User) => {
    if (!editingUserOriginalId) return;
    try {
      const oldId = editingUserOriginalId;
      const newId = updatedUser.id.trim();

      if (!newId) {
        addToast("User ID cannot be empty", "Error");
        return;
      }

      // Check if new ID already exists and it belongs to another user
      if (newId !== oldId && users.some(u => u.id === newId)) {
        addToast("A user with this ID already exists", "Error");
        return;
      }

      setUsers(prev => {
        const updated = deduplicate<User>(prev.map(u => u.id === oldId ? { ...updatedUser, id: newId } : u));
        api.saveUsers(updated);
        return updated;
      });

      // Update tasks' assignments if the user ID changed
      if (newId !== oldId) {
        setTasks(prevTasks => {
          const updatedTasks = prevTasks.map(t => t.assignedTo === oldId ? { ...t, assignedTo: newId } : t);
          api.saveTasks(updatedTasks);
          return updatedTasks;
        });
      }

      // If we are editing ourselves, let's update local storage or current user session!
      if (currentUser && currentUser.id === oldId) {
        const updatedSelf = { ...currentUser, ...updatedUser, id: newId };
        setCurrentUser(updatedSelf);
        localStorage.setItem("taskflow_user", JSON.stringify(updatedSelf));
      }

      setEditingUser(null);
      setEditingUserOriginalId(null);
      addToast(`User ${updatedUser.username} updated successfully!`, "Success");
    } catch (err) {
      addToast("Failed to update user", "Error");
    }
  };

  const handleDeleteUser = async (userId: string) => {
    if (currentUser && currentUser.id === userId) {
      addToast("You cannot delete your own admin account while logged in!", "Error");
      return;
    }
    
    if (!window.confirm("Are you sure you want to delete this user? This will also unassign their tasks.")) {
      return;
    }

    try {
      setUsers(prev => {
        const updated = prev.filter(u => u.id !== userId);
        api.saveUsers(updated);
        return updated;
      });

      // Clear task assignments for the deleted user
      setTasks(prevTasks => {
        const updatedTasks = prevTasks.map(t => t.assignedTo === userId ? { ...t, assignedTo: "" } : t);
        api.saveTasks(updatedTasks);
        return updatedTasks;
      });

      setEditingUser(null);
      setEditingUserOriginalId(null);
      addToast("User deleted successfully!", "Success");
    } catch (err) {
      addToast("Failed to delete user", "Error");
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setLoginUsername("");
    setLoginPassword("");
    localStorage.removeItem("taskflow_user");
  };

  // Admin Actions
  const addUser = async (e: React.FormEvent) => {
    e.preventDefault();
    const userToAdd = { ...newUser, id: generateId() };
    
    setUsers(prev => {
      const updated = deduplicate([...prev, userToAdd]);
      api.saveUsers(updated);
      return updated;
    });

    setShowUserForm(false);
    setNewUser({ username: "", password: "", role: "User", officeLocation: "", department: "" });
    addToast(`User ${userToAdd.username} added!`, "Success");
  };

  const deleteTask = async (taskId: string) => {
    setTasks(prev => {
      const updated = prev.filter(t => t.id !== taskId);
      api.saveTasks(updated);
      return updated;
    });
  };

  const addTask = async (e: React.FormEvent) => {
    e.preventDefault();
    
    let targetUserIds: string[] = [];

    if (newTask.assignmentType === "individual") {
      targetUserIds = [newTask.assignedTo];
    } else if (newTask.assignmentType === "office") {
      targetUserIds = users
        .filter(u => u.officeLocation === newTask.targetOffice)
        .map(u => u.id);
    } else if (newTask.assignmentType === "department") {
      targetUserIds = users
        .filter(u => u.department === newTask.targetDepartment)
        .map(u => u.id);
    }

    if (targetUserIds.length === 0) {
      setError("No users found for this assignment criteria.");
      return;
    }

    const newTasks: Task[] = targetUserIds.map(userId => ({
      id: generateId(),
      title: newTask.title,
      description: newTask.description,
      assignedTo: userId,
      status: "Pending",
      isAccepted: false,
      priority: newTask.priority,
      category: newTask.category || "General",
      timestampCreated: new Date().toISOString(),
      deadline: newTask.deadline || undefined,
    }));

    setTasks(prev => {
      const updated = deduplicate([...prev, ...newTasks]);
      api.saveTasks(updated);
      return updated;
    });
    
    setShowTaskForm(false);
    setNewTask({ 
      title: "", 
      description: "", 
      assignmentType: "individual",
      assignedTo: "", 
      targetOffice: "",
      targetDepartment: "",
      deadline: "", 
      priority: "Medium", 
      category: "General" 
    });
    setError(null);
  };

  const updateTaskDeadline = async (taskId: string, newDeadline: string) => {
    const updatedTasks = tasks.map(t => t.id === taskId ? { ...t, deadline: newDeadline } : t);
    await api.saveTasks(updatedTasks);
    setTasks(updatedTasks);
    setEditingDeadline(null);
  };

  // User Actions
  const acceptTask = async (taskId: string) => {
    const updatedTasks = tasks.map(t => 
      t.id === taskId ? { ...t, isAccepted: true } : t
    );
    await api.saveTasks(updatedTasks);
    setTasks(updatedTasks);
    addToast("Task accepted!");
    
    // Notify Admin of acceptance
    const task = tasks.find(t => t.id === taskId);
    if (task) {
      await api.addNotification({
        id: generateId(),
        userId: "admin-id",
        title: "Task Accepted",
        message: `${currentUser.username} has accepted the task: ${task.title}`,
        type: "acceptance",
        isRead: false,
        timestamp: new Date().toISOString()
      });
    }
  };

  const markAsDone = async (taskId: string, comment: string) => {
    const updatedTasks = tasks.map(t => 
      t.id === taskId 
        ? { 
            ...t, 
            status: "Completed" as const, 
            timestampCompleted: new Date().toISOString(),
            completionComment: comment || undefined
          } 
        : t
    );
    await api.saveTasks(updatedTasks);
    setTasks(updatedTasks);
    setShowCommentModal(null);
    setCompletionComment("");
  };

  const exportPendingToCSV = () => {
    const pendingTasks = tasks.filter(t => t.status === "Pending");
    if (pendingTasks.length === 0) return;

    const headers = ["ID", "Title", "Description", "Assigned To", "Priority", "Category", "Deadline", "Accepted", "Created At"];
    const rows = pendingTasks.map(t => {
      const user = users.find(u => u.id === t.assignedTo);
      return [
        t.id,
        `"${t.title.replace(/"/g, '""')}"`,
        `"${t.description.replace(/"/g, '""')}"`,
        user ? user.username : "Unassigned",
        t.priority,
        t.category,
        t.deadline || "N/A",
        t.isAccepted ? "Yes" : "No",
        new Date(t.timestampCreated).toLocaleString()
      ];
    });

    const csvContent = [headers, ...rows].map(e => e.join(",")).join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `pending_tasks_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const filteredTasks = tasks.filter(task => {
    const matchesUser = currentUser?.role === "Admin" || task.assignedTo === currentUser?.id;
    const matchesStatus = taskFilter === "All" || task.status === taskFilter;
    const matchesPriority = priorityFilter === "All" || task.priority === priorityFilter;
    
    // Acceptance Filter
    const matchesAcceptance = acceptanceFilter === "All" || 
      (acceptanceFilter === "Accepted" && task.isAccepted) || 
      (acceptanceFilter === "Unaccepted" && !task.isAccepted);

    // Office/Department Filter (Admin only or joined check)
    const taskUser = users.find(u => u.id === task.assignedTo);
    const matchesOffice = officeFilter === "All" || (taskUser?.officeLocation === officeFilter);
    const matchesDepartment = departmentFilter === "All" || (taskUser?.department === departmentFilter);

    const matchesSearch = 
      task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      task.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (task.category && task.category.toLowerCase().includes(searchQuery.toLowerCase()));
    
    return matchesUser && matchesStatus && matchesPriority && matchesAcceptance && matchesOffice && matchesDepartment && matchesSearch;
  }).sort((a, b) => {
    if (sortBy === "Newest") {
      return new Date(b.timestampCreated).getTime() - new Date(a.timestampCreated).getTime();
    }
    if (sortBy === "Deadline") {
      if (!a.deadline) return 1;
      if (!b.deadline) return -1;
      return new Date(a.deadline).getTime() - new Date(b.deadline).getTime();
    }
    if (sortBy === "Priority") {
      const pMap = { "High": 3, "Medium": 2, "Low": 1 };
      return pMap[b.priority] - pMap[a.priority];
    }
    return 0;
  });

  const getDaysLeft = (deadline: string | undefined) => {
    if (!deadline) return null;
    const diff = new Date(deadline).getTime() - new Date().getTime();
    const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
    return days;
  };

  const stats = {
    total: tasks.filter(t => currentUser?.role === "Admin" || t.assignedTo === currentUser?.id).length,
    pending: tasks.filter(t => (currentUser?.role === "Admin" || t.assignedTo === currentUser?.id) && t.status === "Pending").length,
    completed: tasks.filter(t => (currentUser?.role === "Admin" || t.assignedTo === currentUser?.id) && t.status === "Completed").length,
    unaccepted: tasks.filter(t => (currentUser?.role === "Admin" || t.assignedTo === currentUser?.id) && t.status === "Pending" && !t.isAccepted).length,
    overdue: tasks.filter(t => {
      const isMine = currentUser?.role === "Admin" || t.assignedTo === currentUser?.id;
      const isPending = t.status === "Pending";
      const isOverdue = t.deadline && new Date(t.deadline) < new Date();
      return isMine && isPending && isOverdue;
    }).length
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <motion.div 
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full"
        />
      </div>
    );
  }

  if (!currentUser) {
    return (
      <div className="min-h-screen bg-slate-50/60 flex items-center justify-center p-4 relative overflow-hidden">
        {/* Animated Background Visuals */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <motion.div 
            animate={{ 
              scale: [1, 1.2, 1],
              opacity: [0.3, 0.5, 0.3],
              rotate: [0, 45, 0]
            }}
            transition={{ duration: 15, repeat: Infinity }}
            className="absolute -top-[10%] -left-[5%] w-[400px] h-[400px] bg-emerald-400/20 rounded-full blur-[100px]"
          />
          <motion.div 
            animate={{ 
              scale: [1, 1.3, 1],
              opacity: [0.2, 0.4, 0.2],
              rotate: [0, -30, 0]
            }}
            transition={{ duration: 20, repeat: Infinity, delay: 2 }}
            className="absolute -bottom-[10%] -right-[5%] w-[500px] h-[500px] bg-indigo-400/10 rounded-full blur-[120px]"
          />
          <svg className="absolute inset-0 w-full h-full opacity-[0.03]" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                <path d="M 40 0 L 0 0 0 40" fill="none" stroke="currentColor" strokeWidth="1" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#grid)" />
          </svg>
        </div>

        <motion.div 
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ type: "spring", damping: 20, stiffness: 100 }}
          className="w-full max-w-sm relative z-10"
        >
          <Card className="p-8 bg-white/90 backdrop-blur-xl border border-white shadow-[0_20px_50px_rgba(15,23,42,0.06)] rounded-[2.5rem]">
            <div className="text-center mb-8">
              <motion.div 
                whileHover={{ scale: 1.05 }}
                className="w-24 h-24 mx-auto mb-4 relative drop-shadow-sm p-2 bg-emerald-50 rounded-3xl"
              >
                <img 
                  src={getRelativeUrl("app_icon.svg")} 
                  alt="TaskFlow Pro Logo" 
                  className="w-full h-full object-contain"
                  referrerPolicy="no-referrer"
                />
              </motion.div>
              <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">TaskFlow Pro</h1>
              <p className="text-sm text-slate-500 mt-2 font-medium">Sign in to manage your tasks</p>
            </div>

            <form onSubmit={handleLogin} className="space-y-5">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-[0.15em] text-slate-400 ml-1">Username</label>
                <input 
                  type="text" 
                  value={loginUsername} 
                  onChange={e => setLoginUsername(e.target.value)} 
                  placeholder="Enter your username"
                  required
                  className="w-full px-5 py-3.5 bg-slate-50/50 border border-slate-200/60 rounded-2xl focus:outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 focus:bg-white transition-all text-slate-800 placeholder-slate-300 font-semibold text-sm"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-[0.15em] text-slate-400 ml-1">Password</label>
                <input 
                  type="password" 
                  value={loginPassword} 
                  onChange={e => setLoginPassword(e.target.value)} 
                  placeholder="Enter your password"
                  required
                  className="w-full px-5 py-3.5 bg-slate-50/50 border border-slate-200/60 rounded-2xl focus:outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 focus:bg-white transition-all text-slate-800 placeholder-slate-300 font-semibold text-sm"
                />
              </div>

              {error && (
                <motion.div 
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-xs text-rose-600 bg-rose-50/80 p-4 rounded-2xl border border-rose-100 flex items-center gap-3 font-medium"
                >
                  <AlertCircle size={16} className="flex-shrink-0" />
                  <span>{error}</span>
                </motion.div>
              )}

              <button 
                type="submit" 
                className="w-full py-4 bg-emerald-600 hover:bg-emerald-700 text-white rounded-2xl font-bold shadow-xl shadow-emerald-600/20 hover:shadow-emerald-600/30 hover:-translate-y-0.5 active:translate-y-0 transition-all flex items-center justify-center gap-2 cursor-pointer mt-8"
              >
                Sign In
              </button>
            </form>

            <div className="mt-10 text-center">
              <p className="text-[10px] text-slate-300 font-bold uppercase tracking-[0.2em]">
                Created By Muhammad Rohail Adnan
              </p>
            </div>
          </Card>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <AnimatePresence mode="popLayout">
        {toastNotifications.map(n => (
          <NotificationToast 
            key={`toast-${n.id}`} 
            message={n.message} 
            title={n.title}
            onClose={() => setToastNotifications(prev => prev.filter(notif => notif.id !== n.id))} 
          />
        ))}
      </AnimatePresence>

      {/* Global Robust Error Handling Popup Modal */}
      {currentUser && error && (
        <ErrorPopupModal 
          error={error} 
          onRetry={async () => {
            setError(null);
            await loadData();
          }} 
          onClose={() => setError(null)} 
        />
      )}

      <AnimatePresence>
        {showNotifications && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowNotifications(false)}
              className="fixed inset-0 bg-slate-900/20 backdrop-blur-sm z-50"
            />
            <NotificationPanel 
              notifications={allNotifications.filter(n => n.userId === currentUser.id || (currentUser.role === "Admin" && n.userId === "admin-id"))}
              onClose={() => setShowNotifications(false)}
              onMarkRead={markNotificationAsRead}
              onClearAll={clearAllNotifications}
            />
          </>
        )}
      </AnimatePresence>

      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 relative drop-shadow-sm flex-shrink-0">
              <img 
                src={getRelativeUrl("app_icon.svg")} 
                alt="TaskFlow Pro Logo" 
                className="w-full h-full object-contain"
                referrerPolicy="no-referrer"
              />
            </div>
            <span className="font-bold text-slate-900 text-lg tracking-tight">TaskFlow Pro</span>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 px-3 py-1.5 bg-amber-50 text-amber-700 rounded-full border border-amber-100 shadow-sm">
              <Clock size={14} className="animate-pulse" />
              <span className="text-[10px] font-bold uppercase tracking-widest leading-none">
                {stats.pending} Pending
              </span>
            </div>

            {"Notification" in window && Notification.permission !== "granted" && (
              <button 
                onClick={requestNotificationPermission}
                className="p-2 text-amber-500 hover:text-amber-600 transition-colors bg-amber-50 rounded-full"
                title="Enable Push Notifications"
              >
                <Bell size={20} className="animate-pulse" />
              </button>
            )}
            <button 
              onClick={() => setShowNotifications(true)}
              className="p-2 text-slate-400 hover:text-indigo-600 transition-colors relative"
              title="Notifications"
            >
              <Bell size={20} />
              {allNotifications.filter(n => !n.isRead && (n.userId === currentUser.id || (currentUser.role === "Admin" && n.userId === "admin-id"))).length > 0 && (
                <span className="absolute top-1 right-1 w-4 h-4 bg-rose-500 border-2 border-white rounded-full flex items-center justify-center">
                  <span className="text-[8px] font-bold text-white">
                    {allNotifications.filter(n => !n.isRead && (n.userId === currentUser.id || (currentUser.role === "Admin" && n.userId === "admin-id"))).length}
                  </span>
                </span>
              )}
            </button>
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-slate-100 rounded-full">
              {currentUser.role === "Admin" ? <Shield size={14} className="text-indigo-600" /> : <UserIcon size={14} className="text-slate-600" />}
              <span className="text-sm font-medium text-slate-700">{currentUser.username}</span>
              <span className="text-[10px] uppercase tracking-wider font-bold text-slate-400 bg-white px-1.5 py-0.5 rounded border border-slate-200">
                {currentUser.role}
              </span>
            </div>
            <button 
              onClick={handleLogout}
              className="p-2 text-slate-400 hover:text-rose-500 transition-colors"
              title="Logout"
            >
              <LogOut size={20} />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="space-y-8">
          {/* Dashboard Header */}
          <div className="flex items-center justify-between gap-4 py-2 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <p className="text-sm font-bold text-slate-500 uppercase tracking-widest">Dashboard Overview</p>
              <button 
                onClick={() => setShowKPIs(!showKPIs)}
                className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all flex items-center gap-2 text-xs font-bold"
              >
                {showKPIs ? <><EyeOff size={14} /> Hide Stats</> : <><Eye size={14} /> Show Stats</>}
              </button>
            </div>
          </div>

          {/* Dashboard Stats */}
          <AnimatePresence>
            {showKPIs && (
              <motion.div 
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.3, ease: "easeInOut" }}
                className="overflow-hidden"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 pb-4">
                  <Card 
                    onClick={() => setTaskFilter("All")}
                    className={`flex items-center gap-4 border-l-4 border-l-indigo-500 cursor-pointer hover:shadow-md transition-all ${taskFilter === "All" ? "ring-2 ring-indigo-500/20 bg-indigo-50/10" : ""}`}
                  >
                    <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl">
                      <LayoutDashboard size={24} />
                    </div>
                    <div>
                      <p className="text-sm text-slate-500">Total Tasks</p>
                      <p className="text-2xl font-bold text-slate-900">{stats.total}</p>
                    </div>
                  </Card>
                  <Card 
                    onClick={() => setTaskFilter("Pending")}
                    className={`flex items-center gap-4 border-l-4 border-l-rose-500 cursor-pointer hover:shadow-md transition-all ${taskFilter === "Pending" ? "ring-2 ring-rose-500/20 bg-rose-50/10" : ""}`}
                  >
                    <div className="p-3 bg-rose-50 text-rose-600 rounded-xl">
                      <Clock size={24} />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-rose-600">Pending</p>
                      <p className="text-2xl font-bold text-rose-700">{stats.pending}</p>
                    </div>
                  </Card>
                  <Card 
                    onClick={() => setTaskFilter("Completed")}
                    className={`flex items-center gap-4 border-l-4 border-l-emerald-500 cursor-pointer hover:shadow-md transition-all ${taskFilter === "Completed" ? "ring-2 ring-emerald-500/20 bg-emerald-50/10" : ""}`}
                  >
                    <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
                      <CheckCircle2 size={24} />
                    </div>
                    <div>
                      <p className="text-sm text-slate-500">Completed</p>
                      <p className="text-2xl font-bold text-slate-900">{stats.completed}</p>
                    </div>
                  </Card>
                  <Card 
                    onClick={() => setAcceptanceFilter("Unaccepted")}
                    className={`flex items-center gap-4 border-l-4 border-l-rose-500 cursor-pointer hover:shadow-md transition-all ${acceptanceFilter === "Unaccepted" ? "ring-2 ring-rose-500/20 bg-rose-50/10" : ""}`}
                  >
                    <div className="p-3 bg-rose-50 text-rose-600 rounded-xl">
                      <X size={24} />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-rose-600">Unaccepted</p>
                      <p className="text-2xl font-bold text-rose-700">{stats.unaccepted}</p>
                    </div>
                  </Card>
                  <Card 
                    className="flex items-center gap-4 border-l-4 border-l-rose-500"
                  >
                    <div className="p-3 bg-rose-50 text-rose-600 rounded-xl">
                      <AlertCircle size={24} />
                    </div>
                    <div>
                      <p className="text-sm text-slate-500">Overdue</p>
                      <p className="text-2xl font-bold text-slate-900">{stats.overdue}</p>
                    </div>
                  </Card>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {currentUser.role === "Admin" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-slate-900">Team Summary</h2>
                <button
                  type="button"
                  onClick={() => setShowTeamSummary(!showTeamSummary)}
                  className="px-3 py-1.5 text-xs font-semibold bg-white border border-slate-200 hover:bg-slate-50 text-slate-600 rounded-xl shadow-sm transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  {showTeamSummary ? "Hide " : "Show "} Team Summary
                </button>
              </div>
              <AnimatePresence initial={false}>
                {showTeamSummary && (
                  <motion.div
                    key="team-summary-drawer"
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.2 }}
                    className="overflow-hidden"
                  >
                    <motion.div 
                      layout
                      initial="hidden"
                      animate="visible"
                      variants={{
                        hidden: { opacity: 0 },
                        visible: {
                          opacity: 1,
                          transition: { staggerChildren: 0.05 }
                        }
                      }}
                      className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pb-1"
                    >
                      <AnimatePresence mode="popLayout">
                        {deduplicate<User>(users).map((user, index) => {
                          const userTasks = tasks.filter(t => t.assignedTo === user.id);
                          const pending = userTasks.filter(t => t.status === "Pending").length;
                          const completed = userTasks.filter(t => t.status === "Completed").length;
                          const completionRate = userTasks.length > 0 ? Math.round((completed / userTasks.length) * 100) : 0;
                          
                          return (
                            <motion.div
                              key={`user-summary-${user.id}-${index}`}
                              variants={{
                                hidden: { opacity: 0, y: 20 },
                                visible: { opacity: 1, y: 0 }
                              }}
                            >
                              <Card className="p-4 relative h-full flex flex-col">
                                <button 
                                  onClick={() => startEditingUser(user)}
                                  className="absolute top-2 right-2 p-1.5 text-slate-400 hover:text-[#18a676] hover:bg-[#18a676]/10 rounded-lg transition-all"
                                  title="Edit User"
                                >
                                  <UserCog size={14} />
                                </button>
                                <div className="flex items-center gap-3 mb-3">
                                  <div className="w-8 h-8 bg-slate-100 rounded-full flex items-center justify-center text-xs font-bold text-slate-500">
                                    {user.username.charAt(0).toUpperCase()}
                                  </div>
                                  <span className="font-bold text-slate-900">{user.username}</span>
                                </div>
                                <div className="grid grid-cols-2 gap-2 mb-4">
                                  <div className="bg-slate-50 p-2 rounded-lg text-center">
                                    <p className="text-[10px] text-slate-400 uppercase font-bold">Pending</p>
                                    <p className="text-lg font-bold text-amber-600">{pending}</p>
                                  </div>
                                  <div className="bg-slate-50 p-2 rounded-lg text-center">
                                    <p className="text-[10px] text-slate-400 uppercase font-bold">Done</p>
                                    <p className="text-lg font-bold text-emerald-600">{completed}</p>
                                  </div>
                                </div>
                                
                                {/* Progress Bar */}
                                <div className="mt-auto pt-2 space-y-1.5">
                                  <div className="flex justify-between text-[10px] font-bold text-slate-400 uppercase">
                                    <span>Progress</span>
                                    <span className="text-indigo-600">{completionRate}%</span>
                                  </div>
                                  <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                                    <motion.div 
                                      initial={{ width: 0 }}
                                      animate={{ width: `${completionRate}%` }}
                                      className={`h-full rounded-full ${
                                        completionRate === 100 ? "bg-emerald-500" :
                                        completionRate > 50 ? "bg-indigo-500" : "bg-amber-500"
                                      }`}
                                    />
                                  </div>
                                </div>
                              </Card>
                            </motion.div>
                          );
                        })}
                      </AnimatePresence>
                    </motion.div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}

          {/* Search and Filters */}
          <Card className="p-6 mb-8">
            <div className="flex flex-col gap-6">
              <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
                <div className="relative w-full md:max-w-md">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                  <input 
                    type="text"
                    placeholder="Search tasks, descriptions, categories..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-medium"
                  />
                </div>
                
                <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest hidden sm:inline">Sort By</span>
                    <select 
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value as any)}
                      className="h-10 text-xs font-bold bg-slate-100 border-none rounded-xl focus:ring-2 focus:ring-indigo-500/20 px-4 cursor-pointer text-slate-600"
                    >
                      <option value="Newest">Recently Added</option>
                      <option value="Deadline">Urgent First</option>
                      <option value="Priority">High Priority</option>
                    </select>
                  </div>
                  {currentUser.role === "Admin" && (
                    <Button variant="secondary" onClick={exportPendingToCSV} className="h-10 text-sm">
                      <Download size={18} /> Export Pending
                    </Button>
                  )}
                  <div className="flex bg-slate-100 p-1 rounded-xl h-10">
                    <button
                      onClick={() => setViewType("grid")}
                      className={`px-3 flex items-center gap-2 rounded-lg transition-all ${viewType === "grid" ? "bg-white text-indigo-600 shadow-sm" : "text-slate-500 hover:text-slate-700"}`}
                    >
                      <LayoutGrid size={16} />
                    </button>
                    <button
                      onClick={() => setViewType("table")}
                      className={`px-3 flex items-center gap-2 rounded-lg transition-all ${viewType === "table" ? "bg-white text-indigo-600 shadow-sm" : "text-slate-500 hover:text-slate-700"}`}
                    >
                      <ListIcon size={16} />
                    </button>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 items-end">
                <div className="space-y-2">
                  <div className="flex items-center gap-2 mb-1">
                    <Filter size={14} className="text-slate-400" />
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Status</span>
                  </div>
                  <div className="flex bg-slate-100 p-1 rounded-xl">
                    {(["All", "Pending", "Completed"] as const).map((f) => (
                      <button
                        key={`filter-status-${f}`}
                        onClick={() => setTaskFilter(f)}
                        className={`flex-1 px-3 py-2 text-xs font-semibold rounded-lg transition-all ${
                          taskFilter === f ? "bg-white text-indigo-600 shadow-sm" : "text-slate-500 hover:text-slate-700"
                        }`}
                      >
                        {f}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center gap-2 mb-1">
                    <AlertCircle size={14} className="text-slate-400" />
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Priority</span>
                  </div>
                  <div className="flex bg-slate-100 p-1 rounded-xl">
                    {(["All", "Low", "Medium", "High"] as const).map((p) => (
                      <button
                        key={`filter-priority-${p}`}
                        onClick={() => setPriorityFilter(p as any)}
                        className={`flex-1 px-3 py-2 text-xs font-semibold rounded-lg transition-all ${
                          priorityFilter === p ? "bg-white text-indigo-600 shadow-sm" : "text-slate-500 hover:text-slate-700"
                        }`}
                      >
                        {p}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center gap-2 mb-1">
                    <CheckCircle2 size={14} className="text-slate-400" />
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Acceptance</span>
                  </div>
                  <div className="flex bg-slate-100 p-1 rounded-xl">
                    {(["All", "Accepted", "Unaccepted"] as const).map((a) => (
                      <button
                        key={`filter-acceptance-${a}`}
                        onClick={() => setAcceptanceFilter(a)}
                        className={`flex-1 px-3 py-2 text-xs font-semibold rounded-lg transition-all ${
                          acceptanceFilter === a ? "bg-white text-indigo-600 shadow-sm" : "text-slate-500 hover:text-slate-700"
                        }`}
                      >
                        {a}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center gap-2 mb-1">
                    <UsersIcon size={14} className="text-slate-400" />
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Team Location</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <select 
                      value={officeFilter}
                      onChange={(e) => setOfficeFilter(e.target.value)}
                      className="flex-1 text-xs font-semibold bg-slate-100 border-none rounded-xl focus:ring-2 focus:ring-indigo-500/20 px-3 py-2.5 appearance-none cursor-pointer"
                    >
                      <option value="All">All Offices</option>
                      {Array.from(new Set(users.map(u => u.officeLocation).filter(Boolean))).map(office => (
                        <option key={office} value={office}>{office}</option>
                      ))}
                    </select>
                    <select 
                      value={departmentFilter}
                      onChange={(e) => setDepartmentFilter(e.target.value)}
                      className="flex-1 text-xs font-semibold bg-slate-100 border-none rounded-xl focus:ring-2 focus:ring-indigo-500/20 px-3 py-2.5 appearance-none cursor-pointer"
                    >
                      <option value="All">All Depts</option>
                      {Array.from(new Set(users.map(u => u.department).filter(Boolean))).map(dept => (
                        <option key={dept} value={dept}>{dept}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {(taskFilter !== "All" || priorityFilter !== "All" || acceptanceFilter !== "All" || officeFilter !== "All" || departmentFilter !== "All" || searchQuery) && (
                <div className="flex items-center justify-end">
                  <button 
                    onClick={() => {
                      setTaskFilter("All");
                      setPriorityFilter("All");
                      setAcceptanceFilter("All");
                      setOfficeFilter("All");
                      setDepartmentFilter("All");
                      setSearchQuery("");
                    }}
                    className="flex items-center gap-2 text-xs text-rose-500 font-bold bg-rose-50 px-4 py-2 rounded-xl hover:bg-rose-100 transition-colors uppercase tracking-wider"
                  >
                    <FilterX size={16} /> Reset All Filters
                  </button>
                </div>
              )}
            </div>
          </Card>

          {currentUser.role === "Admin" ? (
            <div className="space-y-8">

            {/* Admin Actions */}
            <div className="flex flex-wrap gap-4">
              <Button onClick={() => setShowTaskForm(true)}>
                <Plus size={18} /> New Task
              </Button>
              <Button variant="secondary" onClick={() => setShowUserForm(true)}>
                <UsersIcon size={18} /> Manage Users
              </Button>
            </div>

            {/* Task List */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-slate-900">All Tasks</h2>
              </div>
              
              {viewType === "grid" ? (
                <motion.div 
                  layout
                  initial="hidden"
                  animate="visible"
                  variants={{
                    hidden: { opacity: 0 },
                    visible: {
                      opacity: 1,
                      transition: { staggerChildren: 0.05 }
                    }
                  }}
                  className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
                >
                  <AnimatePresence mode="popLayout">
                    {deduplicate<Task>(filteredTasks).map(task => (
                      <motion.div
                        key={`task-grid-${task.id}`}
                        layout
                        variants={{
                          hidden: { opacity: 0, scale: 0.9 },
                          visible: { opacity: 1, scale: 1 }
                        }}
                        exit={{ opacity: 0, scale: 0.9 }}
                      >
                        <Card className="h-full flex flex-col relative overflow-hidden">
                          {/* Priority Indicator */}
                          <div className={`absolute top-0 right-0 w-16 h-16 -mr-8 -mt-8 rotate-45 ${
                            task.priority === "High" ? "bg-rose-500" : 
                            task.priority === "Medium" ? "bg-amber-500" : "bg-emerald-500"
                          }`} />

                          <div className="flex justify-between items-start mb-4">
                            <div className="flex flex-wrap gap-2">
                              <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider ${
                                task.status === "Completed" ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"
                              }`}>
                                {task.status}
                              </span>
                              <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider ${
                                task.isAccepted ? "bg-indigo-100 text-indigo-700" : "bg-slate-100 text-slate-500"
                              }`}>
                                {task.isAccepted ? "Accepted" : "Not Accepted"}
                              </span>
                              <span className="px-2 py-1 bg-slate-100 text-slate-600 rounded text-[10px] font-bold uppercase tracking-wider flex items-center gap-1">
                                <Tag size={10} /> {task.category}
                              </span>
                            </div>
                            <button 
                              onClick={() => deleteTask(task.id)}
                              className="text-slate-300 hover:text-rose-500 transition-colors z-10"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                          <h3 className="font-bold text-slate-900 mb-2">{task.title}</h3>
                          <p className="text-sm text-slate-500 mb-4 flex-grow">{task.description}</p>
                          
                          <div className="space-y-3 mb-4">
                            <div className="flex items-center gap-2 text-xs font-medium">
                              <Flag size={14} className={
                                task.priority === "High" ? "text-rose-500" : 
                                task.priority === "Medium" ? "text-amber-500" : "text-emerald-500"
                              } />
                              <span className="text-slate-600">Priority: {task.priority}</span>
                            </div>

                            {task.deadline && (
                              <div className="flex items-center gap-2">
                                <Calendar size={14} className={
                                  task.status === "Pending" && new Date(task.deadline) < new Date() ? "text-rose-500" : "text-indigo-500"
                                } />
                                <div className="flex flex-col">
                                  <span className={`text-xs font-medium ${
                                    task.status === "Pending" && new Date(task.deadline) < new Date() ? "text-rose-600 font-bold" : "text-slate-600"
                                  }`}>
                                    Due: {new Date(task.deadline).toLocaleDateString()}
                                  </span>
                                  {task.status === "Pending" && (() => {
                                    const days = getDaysLeft(task.deadline);
                                    if (days === null) return null;
                                    const isOverdue = days < 0;
                                    return (
                                      <span className={`text-[10px] font-bold uppercase tracking-tight ${
                                        isOverdue ? "text-rose-600" : 
                                        days <= 2 ? "text-rose-500" : 
                                        days <= 5 ? "text-amber-500" : "text-emerald-500"
                                      }`}>
                                        {isOverdue ? "Overdue" : `${days} day${days === 1 ? '' : 's'} remaining`}
                                      </span>
                                    );
                                  })()}
                                </div>
                                <button 
                                  onClick={() => setEditingDeadline({ id: task.id, deadline: task.deadline || "" })}
                                  className="text-[10px] text-indigo-600 hover:underline ml-auto"
                                >
                                  Edit
                                </button>
                              </div>
                            )}
                          </div>
                          {!task.deadline && (
                            <button 
                              onClick={() => setEditingDeadline({ id: task.id, deadline: "" })}
                              className="mb-4 text-xs text-indigo-600 hover:underline flex items-center gap-1"
                            >
                              <Plus size={12} /> Add Deadline
                            </button>
                          )}

                          {task.completionComment && (
                            <div className="mb-4 p-2 bg-slate-50 rounded-lg border border-slate-100">
                              <p className="text-[10px] uppercase font-bold text-slate-400 mb-1">User Comment</p>
                              <p className="text-xs text-slate-600 italic">"{task.completionComment}"</p>
                            </div>
                          )}

                          <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <div className="w-6 h-6 bg-slate-100 rounded-full flex items-center justify-center text-[10px] font-bold text-slate-500">
                                {users.find(u => u.id === task.assignedTo)?.username.charAt(0).toUpperCase() || "?"}
                              </div>
                              <span className="text-xs text-slate-600">
                                {users.find(u => u.id === task.assignedTo)?.username || "Unassigned"}
                              </span>
                            </div>
                            <div className="flex items-center gap-1 text-slate-400">
                              <Clock size={12} />
                              <span className="text-[10px]">
                                {new Date(task.timestampCreated).toLocaleDateString()}
                              </span>
                            </div>
                          </div>
                        </Card>
                      </motion.div>
                    ))}
                </AnimatePresence>
              </motion.div>
            ) : (
              <Card className="p-0 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-slate-50 border-b border-slate-100">
                          <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-widest">Task</th>
                          <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-widest">Assigned To</th>
                          <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-widest">Status</th>
                          <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-widest">Priority</th>
                          <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-widest">Due Date</th>
                          <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-widest">Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {deduplicate<Task>(filteredTasks).map(task => (
                          <tr key={`task-table-${task.id}`} className="border-b border-slate-50 hover:bg-slate-50/50 transition-colors">
                            <td className="px-6 py-4">
                              <p className="font-bold text-slate-900">{task.title}</p>
                              <p className="text-xs text-slate-500 truncate max-w-[200px]">{task.description}</p>
                            </td>
                            <td className="px-6 py-4">
                              <div className="flex items-center gap-2">
                                <div className="w-6 h-6 bg-slate-100 rounded-full flex items-center justify-center text-[10px] font-bold text-slate-500">
                                  {users.find(u => u.id === task.assignedTo)?.username.charAt(0).toUpperCase() || "?"}
                                </div>
                                <span className="text-xs text-slate-700">
                                  {users.find(u => u.id === task.assignedTo)?.username || "Unassigned"}
                                </span>
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider ${
                                task.status === "Completed" ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"
                              }`}>
                                {task.status}
                              </span>
                            </td>
                            <td className="px-6 py-4">
                              <span className={`flex items-center gap-1.5 text-xs font-semibold ${
                                task.priority === "High" ? "text-rose-600" : task.priority === "Medium" ? "text-amber-600" : "text-emerald-600"
                              }`}>
                                <Flag size={12} /> {task.priority}
                              </span>
                            </td>
                            <td className="px-6 py-4 text-xs text-slate-600 font-medium">
                              {task.deadline ? new Date(task.deadline).toLocaleDateString() : "No Deadline"}
                            </td>
                            <td className="px-6 py-4">
                              <button 
                                onClick={() => deleteTask(task.id)}
                                className="p-2 text-slate-300 hover:text-rose-500 transition-colors"
                              >
                                <Trash2 size={16} />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </Card>
              )}
            </div>
          </div>
        ) : (
            <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-slate-900">My Task Queue</h2>
              <div className="flex items-center gap-3">
                <div className="flex bg-slate-100 p-1 rounded-xl h-10">
                  <button
                    onClick={() => setViewType("grid")}
                    className={`px-3 flex items-center gap-2 rounded-lg transition-all ${viewType === "grid" ? "bg-white text-indigo-600 shadow-sm" : "text-slate-500 hover:text-slate-700"}`}
                  >
                    <LayoutGrid size={16} />
                  </button>
                  <button
                    onClick={() => setViewType("table")}
                    className={`px-3 flex items-center gap-2 rounded-lg transition-all ${viewType === "table" ? "bg-white text-indigo-600 shadow-sm" : "text-slate-500 hover:text-slate-700"}`}
                  >
                    <ListIcon size={16} />
                  </button>
                </div>
                <div className="text-sm text-slate-500 font-medium bg-white px-3 py-2 rounded-xl border border-slate-100 shadow-sm">
                  {stats.pending} Tasks Pending
                </div>
              </div>
            </div>

            {viewType === "grid" ? (
              <div className="grid grid-cols-1 gap-4">
                <AnimatePresence mode="popLayout">
                  {deduplicate<Task>([...filteredTasks])
                    .sort((a, b) => (a.status === "Completed" ? 1 : -1))
                    .map(task => (
                    <motion.div
                      key={`user-task-grid-${task.id}`}
                      layout
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                    >
                      <Card className={`flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative overflow-hidden ${task.status === "Completed" ? "opacity-60" : ""}`}>
                        {/* Priority Indicator */}
                        <div className={`absolute top-0 right-0 w-12 h-12 -mr-6 -mt-6 rotate-45 ${
                          task.priority === "High" ? "bg-rose-500" : 
                          task.priority === "Medium" ? "bg-amber-500" : "bg-emerald-500"
                        }`} />

                        <div className="flex items-start gap-4">
                          <div className={`mt-1 p-2 rounded-lg ${task.status === "Completed" ? "bg-emerald-100 text-emerald-600" : "bg-indigo-100 text-indigo-600"}`}>
                            {task.status === "Completed" ? <CheckCircle2 size={20} /> : <Clock size={20} />}
                          </div>
                          <div>
                            <div className="flex items-center gap-2 mb-1">
                              <h3 className={`font-bold text-slate-900 ${task.status === "Completed" ? "line-through" : ""}`}>
                                {task.title}
                              </h3>
                              <span className="px-1.5 py-0.5 bg-slate-100 text-slate-500 rounded text-[9px] font-bold uppercase flex items-center gap-1">
                                <Tag size={8} /> {task.category}
                              </span>
                            </div>
                            <p className="text-sm text-slate-500">{task.description}</p>
                            
                            <div className="flex flex-wrap items-center gap-4 mt-2">
                              <div className="flex items-center gap-1.5 text-xs font-medium">
                                <Flag size={12} className={
                                  task.priority === "High" ? "text-rose-500" : 
                                  task.priority === "Medium" ? "text-amber-500" : "text-emerald-500"
                                } />
                                <span className="text-slate-500">{task.priority} Priority</span>
                              </div>

                              {task.deadline && (
                                <div className="flex items-center gap-1.5">
                                  <Calendar size={12} className={
                                    task.status === "Pending" && new Date(task.deadline) < new Date() ? "text-rose-500" : "text-slate-400"
                                  } />
                                  <div className="flex flex-col">
                                    <span className={`text-xs font-medium ${
                                      task.status === "Pending" && new Date(task.deadline) < new Date() ? "text-rose-600 font-bold" : "text-slate-500"
                                    }`}>
                                      Due: {new Date(task.deadline).toLocaleDateString()}
                                    </span>
                                    {task.status === "Pending" && (() => {
                                      const days = getDaysLeft(task.deadline);
                                      if (days === null) return null;
                                      const isOverdue = days < 0;
                                      return (
                                        <span className={`text-[10px] font-bold uppercase tracking-tight ${
                                          isOverdue ? "text-rose-600" : 
                                          days <= 2 ? "text-rose-500" : 
                                          days <= 5 ? "text-amber-500" : "text-emerald-500"
                                        }`}>
                                          {isOverdue ? "Overdue" : `${days} day${days === 1 ? '' : 's'} left`}
                                        </span>
                                      );
                                    })()}
                                  </div>
                                </div>
                              )}
                            </div>

                            <div className="flex items-center gap-3 mt-2">
                              <span className="text-[10px] text-slate-400 flex items-center gap-1">
                                <Clock size={10} /> Created: {new Date(task.timestampCreated).toLocaleDateString()}
                              </span>
                              {task.timestampCompleted && (
                                <span className="text-[10px] text-emerald-500 flex items-center gap-1">
                                  <CheckCircle2 size={10} /> Done: {new Date(task.timestampCompleted).toLocaleDateString()}
                                </span>
                              )}
                            </div>
                            {task.completionComment && (
                              <p className="mt-2 text-xs text-slate-500 italic">Comment: "{task.completionComment}"</p>
                            )}
                          </div>
                        </div>
                        
                        <div className="flex flex-col sm:flex-row items-center gap-2">
                          {task.status === "Pending" && !task.isAccepted && (
                            <Button variant="primary" onClick={() => acceptTask(task.id)} className="sm:w-auto w-full">
                              Accept Task
                            </Button>
                          )}
                          
                          {task.status === "Pending" && task.isAccepted && (
                            <Button variant="success" onClick={() => setShowCommentModal(task.id)} className="sm:w-auto w-full">
                              Mark as Done
                            </Button>
                          )}

                          {task.status === "Pending" && task.isAccepted && (
                            <div className="text-[10px] text-emerald-600 font-bold uppercase px-3 py-1 bg-emerald-50 rounded-lg">
                              Task Accepted
                            </div>
                          )}
                        </div>
                      </Card>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            ) : (
              <Card className="p-0 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-100">
                        <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-widest">Task</th>
                        <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-widest">Status</th>
                        <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-widest">Priority</th>
                        <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-widest">Due Date</th>
                        <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-widest md:text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {deduplicate<Task>([...filteredTasks])
                        .sort((a, b) => (a.status === "Completed" ? 1 : -1))
                        .map(task => (
                        <tr key={`user-task-table-${task.id}`} className={`border-b border-slate-50 hover:bg-slate-50/50 transition-colors ${task.status === "Completed" ? "opacity-60" : ""}`}>
                          <td className="px-6 py-4">
                            <p className="font-bold text-slate-900">{task.title}</p>
                            <p className="text-xs text-slate-500 truncate max-w-[200px]">{task.description}</p>
                            <div className="flex items-center gap-2 mt-1">
                              <span className="px-1 py-0.5 bg-slate-100 text-slate-500 rounded text-[8px] font-bold uppercase tracking-tighter">
                                {task.category}
                              </span>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider ${
                              task.status === "Completed" ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"
                            }`}>
                              {task.status}
                            </span>
                            {task.isAccepted && task.status === "Pending" && (
                              <span className="ml-2 text-[10px] text-indigo-500 font-bold uppercase">Accepted</span>
                            )}
                          </td>
                          <td className="px-6 py-4">
                            <span className={`flex items-center gap-1.5 text-xs font-semibold ${
                              task.priority === "High" ? "text-rose-600" : task.priority === "Medium" ? "text-amber-600" : "text-emerald-600"
                            }`}>
                              <Flag size={12} /> {task.priority}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <div className={`text-xs font-medium ${task.status === "Pending" && task.deadline && new Date(task.deadline) < new Date() ? "text-rose-600 font-bold" : "text-slate-600"}`}>
                              {task.deadline ? new Date(task.deadline).toLocaleDateString() : "No Deadline"}
                              {task.status === "Pending" && task.deadline && new Date(task.deadline) < new Date() && " (Overdue)"}
                            </div>
                          </td>
                          <td className="px-6 py-4 md:text-right">
                            {task.status === "Pending" && !task.isAccepted && (
                              <button onClick={() => acceptTask(task.id)} className="text-xs font-bold text-indigo-600 hover:underline">
                                Accept
                              </button>
                            )}
                            {task.status === "Pending" && task.isAccepted && (
                              <button onClick={() => setShowCommentModal(task.id)} className="text-xs font-bold text-emerald-600 hover:underline">
                                Mark Done
                              </button>
                            )}
                            {task.status === "Completed" && (
                              <span className="text-[10px] text-slate-400 font-bold uppercase italic">Completed</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Card>
            )}
          </div>
        )}
      </div>
    </main>

      {/* Modals */}
      <AnimatePresence>
        {showTaskForm && (
          <div key="modal-task-form" className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-lg"
            >
              <Card className="p-8">
                <h2 className="text-xl font-bold text-slate-900 mb-6">Create New Task</h2>
                <form onSubmit={addTask} className="space-y-4">
                  <Input 
                    label="Task Title" 
                    value={newTask.title} 
                    onChange={e => setNewTask({ ...newTask, title: e.target.value })} 
                    placeholder="What needs to be done?"
                    required
                  />
                  <div className="space-y-1">
                    <label className="text-sm font-medium text-slate-600 ml-1">Description</label>
                    <textarea
                      value={newTask.description}
                      onChange={e => setNewTask({ ...newTask, description: e.target.value })}
                      placeholder="Add more details..."
                      rows={3}
                      className="w-full px-4 py-2 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-sm font-medium text-slate-600 ml-1">Assignment Type</label>
                      <select
                        value={newTask.assignmentType}
                        onChange={e => setNewTask({ ...newTask, assignmentType: e.target.value as any })}
                        className="w-full px-4 py-2 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                      >
                        <option value="individual">Individual User</option>
                        <option value="office">Whole Office</option>
                        <option value="department">Whole Department</option>
                      </select>
                    </div>

                    {newTask.assignmentType === "individual" && (
                      <div className="space-y-1">
                        <label className="text-sm font-medium text-slate-600 ml-1">Assign To</label>
                        <select
                          value={newTask.assignedTo}
                          onChange={e => setNewTask({ ...newTask, assignedTo: e.target.value })}
                          required
                          className="w-full px-4 py-2 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                        >
                          <option value="">Select a user</option>
                          {deduplicate<User>(users).map((u, index) => (
                            <option key={`select-user-${u.id}-${index}`} value={u.id}>
                              {u.username} ({u.officeLocation || "No Office"} - {u.department || "No Dept"})
                            </option>
                          ))}
                        </select>
                      </div>
                    )}

                    {newTask.assignmentType === "office" && (
                      <div className="space-y-1">
                        <label className="text-sm font-medium text-slate-600 ml-1">Target Office</label>
                        <select
                          value={newTask.targetOffice}
                          onChange={e => setNewTask({ ...newTask, targetOffice: e.target.value })}
                          required
                          className="w-full px-4 py-2 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                        >
                          <option value="">Select an office</option>
                          {Array.from(new Set(users.map(u => u.officeLocation).filter(Boolean))).map(office => (
                            <option key={office} value={office}>{office}</option>
                          ))}
                        </select>
                      </div>
                    )}

                    {newTask.assignmentType === "department" && (
                      <div className="space-y-1">
                        <label className="text-sm font-medium text-slate-600 ml-1">Target Department</label>
                        <select
                          value={newTask.targetDepartment}
                          onChange={e => setNewTask({ ...newTask, targetDepartment: e.target.value })}
                          required
                          className="w-full px-4 py-2 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                        >
                          <option value="">Select a department</option>
                          {Array.from(new Set(users.map(u => u.department).filter(Boolean))).map(dept => (
                            <option key={dept} value={dept}>{dept}</option>
                          ))}
                        </select>
                      </div>
                    )}
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-sm font-medium text-slate-600 ml-1">Priority</label>
                      <select
                        value={newTask.priority}
                        onChange={e => setNewTask({ ...newTask, priority: e.target.value as Priority })}
                        className="w-full px-4 py-2 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                      >
                        <option value="Low">Low</option>
                        <option value="Medium">Medium</option>
                        <option value="High">High</option>
                      </select>
                    </div>
                    <Input 
                      label="Category" 
                      value={newTask.category} 
                      onChange={e => setNewTask({ ...newTask, category: e.target.value })} 
                      placeholder="e.g. Dev, Design"
                    />
                  </div>
                  <Input 
                    label="Deadline (Optional)" 
                    type="date"
                    value={newTask.deadline} 
                    onChange={e => setNewTask({ ...newTask, deadline: e.target.value })} 
                  />
                  <div className="flex gap-3 pt-4">
                    <Button type="submit" className="flex-1">Create Task</Button>
                    <Button variant="secondary" onClick={() => setShowTaskForm(false)}>Cancel</Button>
                  </div>
                </form>
              </Card>
            </motion.div>
          </div>
        )}

        {showCommentModal && (
          <div key="modal-comment-form" className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-md"
            >
              <Card className="p-8">
                <h2 className="text-xl font-bold text-slate-900 mb-4">Complete Task</h2>
                <p className="text-sm text-slate-500 mb-6">Add an optional comment about the completion of this task.</p>
                <div className="space-y-4">
                  <textarea
                    value={completionComment}
                    onChange={e => setCompletionComment(e.target.value)}
                    placeholder="What was the outcome? (Optional)"
                    rows={3}
                    className="w-full px-4 py-2 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                  />
                  <div className="flex gap-3">
                    <Button variant="success" onClick={() => markAsDone(showCommentModal, completionComment)} className="flex-1">
                      Confirm Done
                    </Button>
                    <Button variant="secondary" onClick={() => { setShowCommentModal(null); setCompletionComment(""); }}>
                      Cancel
                    </Button>
                  </div>
                </div>
              </Card>
            </motion.div>
          </div>
        )}

        {editingDeadline && (
          <div key="modal-editing-deadline" className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-md"
            >
              <Card className="p-8">
                <h2 className="text-xl font-bold text-slate-900 mb-4">Edit Deadline</h2>
                <div className="space-y-4">
                  <Input 
                    label="New Deadline" 
                    type="date"
                    value={editingDeadline.deadline} 
                    onChange={e => setEditingDeadline({ ...editingDeadline, deadline: e.target.value })} 
                  />
                  <div className="flex gap-3">
                    <Button onClick={() => updateTaskDeadline(editingDeadline.id, editingDeadline.deadline)} className="flex-1">
                      Save Deadline
                    </Button>
                    <Button variant="secondary" onClick={() => setEditingDeadline(null)}>
                      Cancel
                    </Button>
                  </div>
                </div>
              </Card>
            </motion.div>
          </div>
        )}

        {showUserForm && (
          <div key="modal-manage-users" className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-2xl"
            >
              <Card className="p-8">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-xl font-bold text-slate-900">Manage Users</h2>
                  <Button variant="secondary" onClick={() => setShowUserForm(false)}>Close</Button>
                </div>

                <form onSubmit={addUser} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8 p-4 bg-slate-50 rounded-2xl border border-slate-100">
                  <Input 
                    label="Username" 
                    value={newUser.username} 
                    onChange={e => setNewUser({ ...newUser, username: e.target.value })} 
                    placeholder="User name"
                    required
                  />
                  <Input 
                    label="Password" 
                    type="password"
                    value={newUser.password} 
                    onChange={e => setNewUser({ ...newUser, password: e.target.value })} 
                    placeholder="Password"
                    required
                  />
                  <Input 
                    label="Office Location" 
                    value={newUser.officeLocation} 
                    onChange={e => setNewUser({ ...newUser, officeLocation: e.target.value })} 
                    placeholder="e.g. New York"
                  />
                  <Input 
                    label="Department" 
                    value={newUser.department} 
                    onChange={e => setNewUser({ ...newUser, department: e.target.value })} 
                    placeholder="e.g. Engineering"
                  />
                  <div className="space-y-1">
                    <label className="text-sm font-medium text-slate-600 ml-1">Role</label>
                    <select
                      value={newUser.role}
                      onChange={e => setNewUser({ ...newUser, role: e.target.value as Role })}
                      className="w-full px-4 py-2 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                    >
                      <option value="User">User</option>
                      <option value="Admin">Admin</option>
                    </select>
                  </div>
                  <div className="flex items-end">
                    <Button type="submit" className="w-full">Add User</Button>
                  </div>
                </form>

                <div className="max-h-64 overflow-y-auto space-y-2">
                  {deduplicate<User>(users).map((u, index) => (
                    <div key={`manage-user-${u.id}-${index}`} className="flex items-center justify-between p-3 bg-white border border-slate-100 rounded-xl">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-slate-100 rounded-full flex items-center justify-center text-xs font-bold text-slate-500">
                          {u.username.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="text-sm font-bold text-slate-900">{u.username}</p>
                          <p className="text-[10px] text-slate-400 uppercase tracking-wider">{u.role}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button 
                          onClick={() => startEditingUser(u)}
                          className="p-1.5 text-slate-400 hover:text-[#18a676] hover:bg-[#18a676]/10 rounded-lg transition-all"
                        >
                          <UserCog size={16} />
                        </button>
                        <span className="text-xs text-slate-300">ID: {u.id.slice(0, 8)}...</span>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            </motion.div>
          </div>
        )}

        {editingUser && (
          <div key="modal-edit-user" className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden border border-slate-200"
            >
              <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-indigo-100 text-indigo-600 rounded-lg">
                    <UserCog size={20} />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900">Edit Team Member</h3>
                    <p className="text-xs text-slate-500">Modify profile and permissions</p>
                  </div>
                </div>
                <button onClick={() => setEditingUser(null)} className="p-2 hover:bg-slate-200 rounded-lg transition-colors">
                  <X size={20} className="text-slate-400" />
                </button>
              </div>
              <div className="p-6 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-400 uppercase ml-1">User ID</label>
                    <input 
                      type="text"
                      value={editingUser.id}
                      onChange={(e) => setEditingUser({...editingUser, id: e.target.value})}
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#18a676]/20 focus:border-[#18a676] outline-none text-sm font-semibold text-slate-800"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-400 uppercase ml-1">Username</label>
                    <input 
                      type="text"
                      value={editingUser.username}
                      onChange={(e) => setEditingUser({...editingUser, username: e.target.value})}
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#18a676]/20 focus:border-[#18a676] outline-none text-sm font-semibold text-slate-800"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-400 uppercase ml-1">Password</label>
                  <input 
                    type="text"
                    value={editingUser.password || ""}
                    onChange={(e) => setEditingUser({...editingUser, password: e.target.value})}
                    placeholder="Enter user password"
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#18a676]/20 focus:border-[#18a676] outline-none text-sm font-semibold text-slate-800"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-400 uppercase ml-1">Role</label>
                    <select 
                      value={editingUser.role}
                      onChange={(e) => setEditingUser({...editingUser, role: e.target.value as any})}
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#18a676]/20 focus:border-[#18a676] outline-none text-sm font-semibold text-slate-800"
                    >
                      <option value="User">User</option>
                      <option value="Admin">Admin</option>
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-400 uppercase ml-1">Office</label>
                    <input 
                      type="text"
                      value={editingUser.officeLocation || ""}
                      onChange={(e) => setEditingUser({...editingUser, officeLocation: e.target.value})}
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#18a676]/20 focus:border-[#18a676] outline-none text-sm font-semibold text-slate-800"
                    />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-400 uppercase ml-1">Department</label>
                  <input 
                    type="text"
                    value={editingUser.department || ""}
                    onChange={(e) => setEditingUser({...editingUser, department: e.target.value})}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#18a676]/20 focus:border-[#18a676] outline-none text-sm font-semibold text-slate-800"
                  />
                </div>
              </div>
              <div className="p-6 bg-slate-50 border-t border-slate-100 flex flex-wrap gap-3 items-center justify-between">
                <div>
                  {currentUser && currentUser.id !== editingUser.id && (
                    <button
                      type="button"
                      onClick={() => handleDeleteUser(editingUser.id)}
                      className="px-3.5 py-2.5 bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
                    >
                      <Trash2 size={14} />
                      Delete User
                    </button>
                  )}
                </div>
                <div className="flex gap-2">
                  <Button variant="secondary" onClick={() => { setEditingUser(null); setEditingUserOriginalId(null); }}>
                    Cancel
                  </Button>
                  <button
                    onClick={() => handleEditUser(editingUser)}
                    className="px-5 py-2.5 bg-[#18a676] hover:bg-[#148e64] text-white rounded-xl text-sm font-bold shadow-sm transition-all cursor-pointer"
                  >
                    Save Changes
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* AI Assistant Chat floating button */}
      <div className="fixed bottom-6 right-6 z-40 flex flex-col items-end">
        <AnimatePresence>
          {isChatOpen && (
            <motion.div
              initial={{ opacity: 0, scale: 0.8, y: 30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.8, y: 30 }}
              transition={{ type: "spring", damping: 25, stiffness: 350 }}
              className="bg-white border border-slate-200 rounded-2xl shadow-2xl w-[370px] sm:w-[420px] h-[550px] flex flex-col mb-4 overflow-hidden"
            >
              {/* Header */}
              <div className="bg-[#18a676] text-white px-5 py-4 flex items-center justify-between shadow-sm">
                <div className="flex items-center gap-2.5">
                  <div className="bg-white/15 p-1.5 rounded-lg flex items-center justify-center">
                    <Sparkles size={18} className="text-white animate-pulse" />
                  </div>
                  <div>
                    <h3 className="font-bold text-sm tracking-wide">TaskFlow Pro AI Assistant</h3>
                    <div className="flex items-center gap-1.5 mt-0.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping"></span>
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 absolute"></span>
                      <span className="text-[10px] text-emerald-100 font-medium pl-3">FAQ Agent Active</span>
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => setIsChatOpen(false)}
                  className="text-white/80 hover:text-white p-1 hover:bg-white/10 rounded-lg transition-colors cursor-pointer"
                  title="Close Assistant"
                >
                  <X size={18} />
                </button>
              </div>

              {/* Chat Body */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/50">
                {chatHistory.map((chat, idx) => (
                  <div key={`chat-bubble-${idx}`} className={`flex ${chat.sender === "user" ? "justify-end" : "justify-start"}`}>
                    <div className="max-w-[85%] flex gap-2.5 items-start">
                      {chat.sender !== "user" && (
                        <div className="w-7 h-7 rounded-lg bg-[#18a676]/10 flex items-center justify-center text-[#18a676] shrink-0 font-bold border border-[#18a676]/20 text-xs">
                          AI
                        </div>
                      )}
                      <div className={`p-3 rounded-2xl text-xs leading-relaxed whitespace-pre-wrap ${
                        chat.sender === "user" 
                          ? "bg-[#18a676] text-white rounded-tr-none shadow-sm" 
                          : "bg-white border border-slate-200 text-slate-700 rounded-tl-none shadow-sm"
                      }`}>
                        {chat.text}
                      </div>
                    </div>
                  </div>
                ))}
                
                {isChatLoading && (
                  <div className="flex justify-start">
                    <div className="max-w-[85%] flex gap-2.5 items-start">
                      <div className="w-7 h-7 rounded-lg bg-[#18a676]/10 flex items-center justify-center text-[#18a676] shrink-0 font-bold border border-[#18a676]/20 animate-pulse text-xs">
                        AI
                      </div>
                      <div className="p-3 bg-white border border-slate-200 text-slate-500 rounded-2xl rounded-tl-none shadow-sm flex items-center gap-2 text-xs">
                        <span className="flex gap-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: '0ms' }}></span>
                          <span className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: '150ms' }}></span>
                          <span className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: '300ms' }}></span>
                        </span>
                        Assistant is typing...
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Suggestions quick chips */}
              <div className="px-4 py-2.5 bg-slate-50 border-t border-slate-100 flex gap-2 overflow-x-auto shrink-0 scrollbar-none">
                {[
                  "How to assign bulk task?",
                  "Export task reports?",
                  "How users are managed?",
                  "Alert troubleshooting?"
                ].map((suggest, index) => (
                  <button
                    key={`suggest-chip-${index}`}
                    onClick={() => {
                      setChatMessage(suggest);
                    }}
                    className="shrink-0 bg-white hover:bg-slate-100 border border-slate-200 text-slate-600 rounded-full px-3 py-1 text-[11px] font-medium transition-all cursor-pointer"
                  >
                    {suggest}
                  </button>
                ))}
              </div>

              {/* Chat Input */}
              <form onSubmit={handleSendChatMessage} className="p-3 bg-white border-t border-slate-100 flex items-center gap-2 shrink-0">
                <input
                  type="text"
                  value={chatMessage}
                  onChange={(e) => setChatMessage(e.target.value)}
                  placeholder="Ask any FAQ question..."
                  className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs outline-none focus:ring-2 focus:ring-[#18a676]/20 focus:border-[#18a676] transition-all text-slate-700"
                  disabled={isChatLoading}
                />
                <button
                  type="submit"
                  disabled={!chatMessage.trim() || isChatLoading}
                  className={`p-2.5 rounded-xl flex items-center justify-center transition-all cursor-pointer ${
                    chatMessage.trim() && !isChatLoading 
                      ? "bg-[#18a676] hover:bg-[#148e64] text-white shadow-md shadow-[#18a676]/10" 
                      : "bg-slate-100 text-slate-400 cursor-not-allowed"
                  }`}
                  title="Send message"
                >
                  <Send size={15} />
                </button>
              </form>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Float action toggle button */}
        <button
          onClick={() => setIsChatOpen(!isChatOpen)}
          className={`p-4 rounded-full shadow-2xl flex items-center justify-center hover:scale-105 transition-all duration-300 border-none outline-none cursor-pointer ${
            isChatOpen 
              ? "bg-slate-800 hover:bg-slate-950 text-white" 
              : "bg-[#18a676] hover:bg-[#148e64] text-white"
          }`}
          title="Toggle AI Help Center"
        >
          {isChatOpen ? (
            <X size={24} />
          ) : (
            <div className="relative">
              <MessageSquare size={24} />
              <span className="absolute -top-1.5 -right-1.5 bg-rose-500 text-white text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center border-2 border-white animate-bounce">
                AI
              </span>
            </div>
          )}
        </button>
      </div>
    </div>
  );
}
