import React, { useState, useEffect } from 'react';
import { Calendar, TrendingUp, ChevronLeft, ChevronRight, Edit3, Plus, Trash2, RotateCcw, X } from 'lucide-react';

const DEFAULT_ACTIVITIES = [
  { id: 'wakeup', name: 'Wake up early (before 5 AM)', color: '#FFB3BA', emoji: '🌅', startDate: null, endDate: null },
  { id: 'exercise', name: 'Exercise', color: '#BAE1FF', emoji: '💪', startDate: null, endDate: null },
  { id: 'java', name: 'Java + DSA', color: '#BAFFC9', emoji: '💻', startDate: null, endDate: null },
  { id: 'corecs', name: 'Core CS', color: '#FFFFBA', emoji: '🖥️', startDate: null, endDate: null },
  { id: 'art', name: 'Art', color: '#FFD4E5', emoji: '🎨', startDate: null, endDate: null },
  { id: 'project', name: 'Project', color: '#D4BAFF', emoji: '🚀', startDate: null, endDate: null }
];

const PASTEL_COLORS = [
  '#FFB3BA', '#BAE1FF', '#BAFFC9', '#FFFFBA', '#FFD4E5', '#D4BAFF',
  '#FFC8DD', '#BDE0FE', '#A2D2FF', '#CDB4DB', '#FEC89A', '#E7C6FF'
];

export default function ActivityTracker() {
  const [data, setData] = useState({});
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedMonth, setSelectedMonth] = useState(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  });
  const [showEditModal, setShowEditModal] = useState(false);
  const [editForm, setEditForm] = useState({ name: '', emoji: '', color: PASTEL_COLORS[0] });
  const [isAddingNew, setIsAddingNew] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (!loading) {
      saveData();
    }
  }, [data, activities, loading]);

  const loadData = () => {
    const storedData = localStorage.getItem('activity_tracker_data');
    const storedActivities = localStorage.getItem('activity_definitions');
    
    if (storedData) {
      setData(JSON.parse(storedData));
    }
    
    if (storedActivities) {
      setActivities(JSON.parse(storedActivities));
    } else {
      // First time - set all default activities with today's date as start
      const today = new Date().toISOString().split('T')[0];
      const initialActivities = DEFAULT_ACTIVITIES.map(act => ({
        ...act,
        startDate: today
      }));
      setActivities(initialActivities);
    }
    
    setLoading(false);
  };

  const saveData = () => {
    localStorage.setItem('activity_tracker_data', JSON.stringify(data));
    localStorage.setItem('activity_definitions', JSON.stringify(activities));
  };

  const getActivitiesForDate = (date) => {
    return activities.filter(activity => {
      const isStarted = !activity.startDate || activity.startDate <= date;
      const isActive = !activity.endDate || activity.endDate > date;
      return isStarted && isActive;
    });
  };

  const toggleActivity = (date, activityId) => {
    const today = new Date().toISOString().split('T')[0];
    if (date !== today) return;
    
    setData(prev => {
      const newData = { ...prev };
      if (!newData[date]) {
        newData[date] = {};
      }
      newData[date] = { ...newData[date] };
      newData[date][activityId] = !newData[date][activityId];
      return newData;
    });
  };

  const handleAddActivity = () => {
    if (!editForm.name.trim() || !editForm.emoji.trim()) return;
    
    const today = new Date().toISOString().split('T')[0];
    const newActivity = {
      id: `activity_${Date.now()}`,
      name: editForm.name.trim(),
      emoji: editForm.emoji.trim(),
      color: editForm.color,
      startDate: today,
      endDate: null
    };
    
    setActivities(prev => [...prev, newActivity]);
    setEditForm({ name: '', emoji: '', color: PASTEL_COLORS[0] });
    setIsAddingNew(false);
  };

  const handleRemoveActivity = (activityId) => {
    const today = new Date().toISOString().split('T')[0];
    setActivities(prev => prev.map(act => 
      act.id === activityId ? { ...act, endDate: today } : act
    ));
  };

  const handleRestoreActivity = (activityId) => {
    setActivities(prev => prev.map(act => 
      act.id === activityId ? { ...act, endDate: null } : act
    ));
  };

  const handleUpdateActivity = (activityId, updates) => {
    setActivities(prev => prev.map(act => 
      act.id === activityId ? { ...act, ...updates } : act
    ));
  };

  const getMonthsArray = () => {
    const months = [];
    const start = new Date();
    const end = new Date('2026-12-31');
    
    const current = new Date(start.getFullYear(), start.getMonth(), 1);
    
    while (current <= end) {
      months.push({
        key: `${current.getFullYear()}-${String(current.getMonth() + 1).padStart(2, '0')}`,
        label: current.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
      });
      current.setMonth(current.getMonth() + 1);
    }
    
    return months;
  };

  const getDaysInMonth = (yearMonth) => {
    const [year, month] = yearMonth.split('-').map(Number);
    const daysInMonth = new Date(year, month, 0).getDate();
    const days = [];
    
    for (let day = 1; day <= daysInMonth; day++) {
      days.push(`${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`);
    }
    
    return days;
  };

  const getMonthCompletionData = (yearMonth) => {
    const days = getDaysInMonth(yearMonth);
    return days.map(date => {
      const dayActivities = getActivitiesForDate(date);
      const dayData = data[date] || {};
      const completed = dayActivities.filter(act => dayData[act.id]).length;
      return {
        date: new Date(date).getDate(),
        completed,
        total: dayActivities.length
      };
    });
  };

  const getMonthStats = (yearMonth) => {
    const days = getDaysInMonth(yearMonth);
    const today = new Date().toISOString().split('T')[0];
    const relevantDays = days.filter(d => d <= today);
    
    let totalCompleted = 0;
    let totalPossible = 0;
    let perfectDays = 0;
    
    relevantDays.forEach(date => {
      const dayActivities = getActivitiesForDate(date);
      const dayData = data[date] || {};
      const completed = dayActivities.filter(act => dayData[act.id]).length;
      totalCompleted += completed;
      totalPossible += dayActivities.length;
      if (completed === dayActivities.length && dayActivities.length > 0) perfectDays++;
    });
    
    const overallPercentage = totalPossible > 0 
      ? Math.round((totalCompleted / totalPossible) * 100)
      : 0;
    
    return { relevantDays: relevantDays.length, perfectDays, overallPercentage };
  };

  const navigateMonth = (direction) => {
    const [year, month] = selectedMonth.split('-').map(Number);
    const date = new Date(year, month - 1, 1);
    date.setMonth(date.getMonth() + direction);
    setSelectedMonth(`${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`);
  };

  const months = getMonthsArray();
  const currentMonthIndex = months.findIndex(m => m.key === selectedMonth);
  const days = getDaysInMonth(selectedMonth);
  const completionData = getMonthCompletionData(selectedMonth);
  const monthStats = getMonthStats(selectedMonth);

  const maxHeight = 100;
  const graphData = completionData.map(d => ({
    ...d,
    percentage: d.total > 0 ? (d.completed / d.total) * 100 : 0,
    height: d.total > 0 ? (d.completed / d.total) * maxHeight : 0
  }));

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 via-blue-50 to-purple-50 flex items-center justify-center">
        <div className="text-gray-800 text-xl">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-blue-50 to-purple-50 text-gray-800 p-8">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8 flex justify-between items-start">
          <div>
            <h1 className="text-4xl font-bold mb-2 flex items-center gap-3">
              <Calendar className="w-10 h-10" />
              Daily Activity Tracker
            </h1>
            <p className="text-gray-600">Track your daily habits and visualize your progress</p>
          </div>
          <button
            onClick={() => setShowEditModal(true)}
            className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-pink-400 to-purple-400 text-white rounded-lg hover:from-pink-500 hover:to-purple-500 transition-all"
          >
            <Edit3 className="w-5 h-5" />
            Edit Activities
          </button>
        </div>

        {/* Activity Legend */}
        <div className="bg-white/80 backdrop-blur-sm rounded-xl shadow-lg p-6 mb-8 border border-pink-100">
          <h2 className="text-xl font-semibold mb-4">Active Activities (Today)</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {getActivitiesForDate(new Date().toISOString().split('T')[0]).map(activity => (
              <div key={activity.id} className="flex items-center gap-3">
                <div 
                  className="w-6 h-6 rounded flex items-center justify-center text-sm"
                  style={{ backgroundColor: activity.color }}
                >
                  {activity.emoji}
                </div>
                <span className="text-sm">{activity.name}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Month Navigation */}
        <div className="bg-white/80 backdrop-blur-sm rounded-xl shadow-lg p-4 mb-8 border border-blue-100">
          <div className="flex items-center justify-between">
            <button
              onClick={() => navigateMonth(-1)}
              disabled={currentMonthIndex === 0}
              className="p-2 rounded-lg hover:bg-pink-100 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
            
            <div className="flex items-center gap-2 overflow-x-auto flex-1 mx-4">
              {months.map(month => (
                <button
                  key={month.key}
                  onClick={() => setSelectedMonth(month.key)}
                  className={`px-4 py-2 rounded-lg whitespace-nowrap transition-all ${
                    selectedMonth === month.key
                      ? 'bg-gradient-to-r from-pink-300 to-blue-300 text-white font-semibold'
                      : 'bg-gray-100 hover:bg-gray-200'
                  }`}
                >
                  {month.label}
                </button>
              ))}
            </div>
            
            <button
              onClick={() => navigateMonth(1)}
              disabled={currentMonthIndex === months.length - 1}
              className="p-2 rounded-lg hover:bg-pink-100 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* Pixel Grid */}
        <div className="bg-white/80 backdrop-blur-sm rounded-xl shadow-lg p-6 mb-8 border border-blue-100">
          <h2 className="text-xl font-semibold mb-4">
            {months.find(m => m.key === selectedMonth)?.label}
          </h2>
          <div className="overflow-x-auto">
            <div className="inline-block min-w-full">
              {/* Header Row */}
              <div className="flex gap-2 mb-2">
                <div className="w-40 flex-shrink-0"></div>
                {days.map(date => (
                  <div key={date} className="w-10 text-xs text-center text-gray-500">
                    {new Date(date).getDate()}
                  </div>
                ))}
              </div>

              {/* Activity Rows - Show all activities that existed during this month */}
              {activities.map(activity => {
                // Check if activity appears at all in this month
                const monthDays = getDaysInMonth(selectedMonth);
                const appearsInMonth = monthDays.some(date => {
                  const isStarted = !activity.startDate || activity.startDate <= date;
                  const isActive = !activity.endDate || activity.endDate > date;
                  return isStarted && isActive;
                });

                if (!appearsInMonth) return null;

                return (
                  <div key={activity.id} className="flex gap-2 mb-2 items-center">
                    <div className="w-40 text-sm flex-shrink-0 truncate flex items-center gap-2" title={activity.name}>
                      <span className="text-lg">{activity.emoji}</span>
                      <span>{activity.name}</span>
                    </div>
                    {days.map(date => {
                      const isCompleted = data[date]?.[activity.id];
                      const today = new Date().toISOString().split('T')[0];
                      const isPast = date < today;
                      const isFuture = date > today;
                      
                      // Check if activity was active on this specific date
                      const wasActiveOnDate = (!activity.startDate || activity.startDate <= date) && 
                                             (!activity.endDate || activity.endDate > date);
                      
                      const isDisabled = isPast || isFuture || !wasActiveOnDate;
                      
                      return (
                        <button
                          key={`${date}-${activity.id}`}
                          onClick={() => !isDisabled && toggleActivity(date, activity.id)}
                          disabled={isDisabled}
                          className={`w-10 h-10 rounded border-2 transition-all ${
                            wasActiveOnDate 
                              ? 'border-black hover:border-pink-400 disabled:hover:border-black' 
                              : 'border-gray-300 cursor-not-allowed'
                          } ${isDisabled ? 'opacity-50 cursor-not-allowed' : ''}`}
                          style={{
                            backgroundColor: isCompleted && wasActiveOnDate ? activity.color : 'transparent'
                          }}
                          title={`${activity.name} - ${date}${isPast ? ' (Past - locked)' : isFuture ? ' (Future)' : !wasActiveOnDate ? ' (Not active)' : ''}`}
                        />
                      );
                    })}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Analytics Graph */}
        <div className="bg-white/80 backdrop-blur-sm rounded-xl shadow-lg p-6 mb-8 border border-purple-100">
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <TrendingUp className="w-6 h-6" />
            Daily Completion Analysis - {months.find(m => m.key === selectedMonth)?.label}
          </h2>
          <div className="overflow-x-auto">
            <div className="inline-flex items-end gap-1 min-w-full h-64">
              {graphData.map((item, index) => (
                <div key={index} className="flex flex-col items-center flex-1 min-w-[20px]">
                  <div className="text-xs mb-1 text-gray-600">
                    {item.completed}/{item.total}
                  </div>
                  <div className="w-full bg-gray-100 rounded-t relative" style={{ height: `${maxHeight}px` }}>
                    <div
                      className="absolute bottom-0 w-full rounded-t transition-all duration-300"
                      style={{
                        height: `${item.height}px`,
                        backgroundColor: item.percentage === 100 ? '#BAE1FF' : 
                                       item.percentage >= 75 ? '#BAFFC9' :
                                       item.percentage >= 50 ? '#FFFFBA' : '#FFB3BA'
                      }}
                    />
                  </div>
                  <div className="text-xs mt-2 text-gray-500">
                    {item.date}
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="mt-8 flex justify-center gap-6 text-sm">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-[#FFB3BA] rounded"></div>
              <span>0-49%</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-[#FFFFBA] rounded"></div>
              <span>50-74%</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-[#BAFFC9] rounded"></div>
              <span>75-99%</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-[#BAE1FF] rounded"></div>
              <span>100%</span>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white/80 backdrop-blur-sm rounded-xl shadow-lg p-6 border border-blue-100">
            <div className="text-3xl font-bold text-blue-500">
              {monthStats.relevantDays}
            </div>
            <div className="text-gray-600">Days in {months.find(m => m.key === selectedMonth)?.label.split(' ')[0]}</div>
          </div>
          <div className="bg-white/80 backdrop-blur-sm rounded-xl shadow-lg p-6 border border-green-100">
            <div className="text-3xl font-bold text-green-500">
              {monthStats.perfectDays}
            </div>
            <div className="text-gray-600">Perfect Days</div>
          </div>
          <div className="bg-white/80 backdrop-blur-sm rounded-xl shadow-lg p-6 border border-purple-100">
            <div className="text-3xl font-bold text-purple-500">
              {monthStats.overallPercentage}%
            </div>
            <div className="text-gray-600">Month Completion</div>
          </div>
        </div>
      </div>

      {/* Edit Activities Modal */}
      {showEditModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white p-6 border-b flex justify-between items-center">
              <h2 className="text-2xl font-bold">Manage Activities</h2>
              <button onClick={() => { setShowEditModal(false); setIsAddingNew(false); }} className="p-2 hover:bg-gray-100 rounded-lg">
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="p-6">
              {/* Add New Activity Section */}
              {!isAddingNew ? (
                <button
                  onClick={() => setIsAddingNew(true)}
                  className="w-full mb-6 p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-pink-400 hover:bg-pink-50 transition-all flex items-center justify-center gap-2 text-gray-600 hover:text-pink-600"
                >
                  <Plus className="w-5 h-5" />
                  Add New Activity
                </button>
              ) : (
                <div className="mb-6 p-4 border-2 border-pink-300 rounded-lg bg-pink-50">
                  <h3 className="font-semibold mb-3">New Activity</h3>
                  <div className="space-y-3">
                    <input
                      type="text"
                      placeholder="Activity name"
                      value={editForm.name}
                      onChange={(e) => setEditForm(prev => ({ ...prev, name: e.target.value }))}
                      className="w-full px-3 py-2 border rounded-lg"
                    />
                    <input
                      type="text"
                      placeholder="Emoji (e.g., 📚)"
                      value={editForm.emoji}
                      onChange={(e) => setEditForm(prev => ({ ...prev, emoji: e.target.value }))}
                      className="w-full px-3 py-2 border rounded-lg"
                      maxLength={2}
                    />
                    <div>
                      <label className="block text-sm mb-2">Color</label>
                      <div className="flex gap-2 flex-wrap">
                        {PASTEL_COLORS.map(color => (
                          <button
                            key={color}
                            onClick={() => setEditForm(prev => ({ ...prev, color }))}
                            className={`w-8 h-8 rounded-lg border-2 ${editForm.color === color ? 'border-gray-800' : 'border-gray-300'}`}
                            style={{ backgroundColor: color }}
                          />
                        ))}
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={handleAddActivity}
                        className="px-4 py-2 bg-pink-500 text-white rounded-lg hover:bg-pink-600"
                      >
                        Add Activity
                      </button>
                      <button
                        onClick={() => { setIsAddingNew(false); setEditForm({ name: '', emoji: '', color: PASTEL_COLORS[0] }); }}
                        className="px-4 py-2 bg-gray-200 rounded-lg hover:bg-gray-300"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Existing Activities */}
              <div className="space-y-3">
                <h3 className="font-semibold text-lg mb-3">Your Activities</h3>
                {activities.map(activity => {
                  const isActive = !activity.endDate;
                  return (
                    <div key={activity.id} className={`p-4 rounded-lg border-2 ${isActive ? 'border-gray-200 bg-white' : 'border-gray-300 bg-gray-50'}`}>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3 flex-1">
                          <div className="w-8 h-8 rounded flex items-center justify-center text-lg" style={{ backgroundColor: activity.color }}>
                            {activity.emoji}
                          </div>
                          <div className="flex-1">
                            <div className="font-medium">{activity.name}</div>
                            <div className="text-xs text-gray-500">
                              {activity.startDate && `Added: ${activity.startDate}`}
                              {activity.endDate && ` • Removed: ${activity.endDate}`}
                            </div>
                          </div>
                          <div className={`px-2 py-1 rounded text-xs font-medium ${isActive ? 'bg-green-100 text-green-700' : 'bg-gray-200 text-gray-600'}`}>
                            {isActive ? 'Active' : 'Removed'}
                          </div>
                        </div>
                        <div className="ml-4">
                          {isActive ? (
                            <button
                              onClick={() => handleRemoveActivity(activity.id)}
                              className="p-2 hover:bg-red-100 rounded-lg text-red-600"
                              title="Remove activity (will disappear from today onwards)"
                            >
                              <Trash2 className="w-5 h-5" />
                            </button>
                          ) : (
                            <button
                              onClick={() => handleRestoreActivity(activity.id)}
                              className="p-2 hover:bg-green-100 rounded-lg text-green-600"
                              title="Restore activity (will reappear from today onwards)"
                            >
                              <RotateCcw className="w-5 h-5" />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}