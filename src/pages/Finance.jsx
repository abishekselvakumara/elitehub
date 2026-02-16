import React, { useState, useEffect } from 'react';
import { 
  Plus, Search, Filter, Download, Calendar, PieChart, 
  TrendingUp, TrendingDown, DollarSign, X, Edit2, Trash2,
  ArrowUp, ArrowDown, ChevronLeft, ChevronRight
} from 'lucide-react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, 
  ResponsiveContainer, PieChart as RePieChart, Pie, Cell 
} from 'recharts';
import { format, subDays, eachDayOfInterval } from 'date-fns';
import api from '../services/api';

const Finance = () => {
  const [transactions, setTransactions] = useState([]);
  const [filteredTransactions, setFilteredTransactions] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [showFilters, setShowFilters] = useState(false);
  const [view, setView] = useState('list');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState(null);
  const [loading, setLoading] = useState(true);
  const [mobilePage, setMobilePage] = useState(1);
  const itemsPerPage = 5;
  
  const [newTransaction, setNewTransaction] = useState({
    description: '',
    amount: '',
    type: 'expense',
    category: 'food',
    date: new Date().toISOString().split('T')[0]
  });

  const categories = [
    'food', 'transport', 'shopping', 'entertainment', 'bills', 'salary', 'other'
  ];

  useEffect(() => {
    fetchTransactions();
  }, []);

  useEffect(() => {
    filterTransactions();
  }, [searchTerm, filterType, selectedCategory, transactions]);

  const fetchTransactions = async () => {
    try {
      setLoading(true);
      const response = await api.get('/finance');
      setTransactions(response.data.sort((a, b) => new Date(b.date) - new Date(a.date)));
      setFilteredTransactions(response.data);
    } catch (error) {
      console.error('Error fetching transactions:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterTransactions = () => {
    let filtered = transactions;
    
    if (searchTerm) {
      filtered = filtered.filter(t => 
        t.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        t.category?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    if (filterType !== 'all') {
      filtered = filtered.filter(t => t.type === filterType);
    }
    
    if (selectedCategory !== 'all') {
      filtered = filtered.filter(t => t.category === selectedCategory);
    }
    
    setFilteredTransactions(filtered);
    setMobilePage(1); // Reset to first page on filter change
  };

  const handleSaveTransaction = async () => {
    if (!newTransaction.description || !newTransaction.amount) return;

    try {
      if (editingTransaction) {
        await api.delete(`/finance/${editingTransaction.id}`);
        const response = await api.post('/finance', {
          description: newTransaction.description,
          amount: parseFloat(newTransaction.amount),
          type: newTransaction.type,
          category: newTransaction.category,
          date: newTransaction.date
        });
        setTransactions(transactions.map(t => 
          t.id === editingTransaction.id ? response.data : t
        ));
      } else {
        const response = await api.post('/finance', {
          description: newTransaction.description,
          amount: parseFloat(newTransaction.amount),
          type: newTransaction.type,
          category: newTransaction.category,
          date: newTransaction.date
        });
        setTransactions([response.data, ...transactions]);
      }
      
      setShowAddModal(false);
      setEditingTransaction(null);
      resetNewTransaction();
    } catch (error) {
      console.error('Error saving transaction:', error);
    }
  };

  const handleDeleteTransaction = async (id) => {
    if (!window.confirm('Delete this transaction?')) return;
    
    try {
      await api.delete(`/finance/${id}`);
      setTransactions(transactions.filter(t => t.id !== id));
    } catch (error) {
      console.error('Error deleting transaction:', error);
    }
  };

  const handleEditTransaction = (transaction) => {
    setEditingTransaction(transaction);
    setNewTransaction({
      description: transaction.description || '',
      amount: transaction.amount?.toString() || '',
      type: transaction.type || 'expense',
      category: transaction.category || 'food',
      date: transaction.date || new Date().toISOString().split('T')[0]
    });
    setShowAddModal(true);
  };

  const resetNewTransaction = () => {
    setNewTransaction({
      description: '',
      amount: '',
      type: 'expense',
      category: 'food',
      date: new Date().toISOString().split('T')[0]
    });
  };

  // Calculate totals
  const totalIncome = filteredTransactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + (t.amount || 0), 0);
  
  const totalExpenses = filteredTransactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + (t.amount || 0), 0);
  
  const balance = totalIncome - totalExpenses;

  // Chart data
  const last7Days = eachDayOfInterval({
    start: subDays(new Date(), 6),
    end: new Date()
  }).map(date => format(date, 'yyyy-MM-dd'));

  const trendData = last7Days.map(date => {
    const dayTransactions = transactions.filter(t => t.date === date);
    return {
      date: format(new Date(date), 'MMM dd'),
      income: dayTransactions.filter(t => t.type === 'income').reduce((sum, t) => sum + (t.amount || 0), 0),
      expenses: dayTransactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + (t.amount || 0), 0)
    };
  });

  const categoryData = categories.map(category => ({
    name: category.charAt(0).toUpperCase() + category.slice(1),
    value: transactions
      .filter(t => t.type === 'expense' && t.category === category)
      .reduce((sum, t) => sum + (t.amount || 0), 0)
  })).filter(c => c.value > 0);

  const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899', '#14B8A6'];

  const exportToCSV = () => {
    const headers = ['Date', 'Description', 'Category', 'Type', 'Amount'];
    const csvData = transactions.map(t => [t.date, t.description, t.category, t.type, t.amount]);
    const csvContent = [headers.join(','), ...csvData.map(row => row.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `transactions-${format(new Date(), 'yyyy-MM-dd')}.csv`;
    a.click();
  };

  // Pagination for mobile
  const totalPages = Math.ceil(filteredTransactions.length / itemsPerPage);
  const paginatedTransactions = filteredTransactions.slice(
    (mobilePage - 1) * itemsPerPage,
    mobilePage * itemsPerPage
  );

  return (
    <div className="min-h-screen bg-[#0A0A0A] pt-14 pb-20 md:pb-8">
      <div className="max-w-7xl mx-auto px-3 sm:px-4 lg:px-8 py-4 md:py-8">
        {/* Header - Mobile Optimized */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 md:mb-8">
          <div>
            <h1 className="text-xl md:text-2xl font-semibold text-[#EDEDED]">Finance</h1>
            <p className="text-xs md:text-sm text-[#6A6A6A] mt-0.5">Track your income and expenses</p>
          </div>
          
          {/* Action Buttons - Stack on mobile */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setView(view === 'list' ? 'chart' : 'list')}
              className="px-3 md:px-4 py-2 bg-[#0F0F0F] border border-[#2A2A2A] text-[#9A9A9A] rounded-lg hover:text-[#EDEDED] hover:border-[#3A3A3A] transition-colors text-xs md:text-sm flex items-center"
            >
              <PieChart className="h-3.5 w-3.5 md:h-4 md:w-4 mr-1.5" />
              <span className="hidden xs:inline">{view === 'list' ? 'Charts' : 'List'}</span>
              <span className="xs:hidden">{view === 'list' ? 'Chart' : 'List'}</span>
            </button>
            
            <button
              onClick={exportToCSV}
              className="px-3 md:px-4 py-2 bg-[#0F0F0F] border border-[#2A2A2A] text-[#9A9A9A] rounded-lg hover:text-[#EDEDED] hover:border-[#3A3A3A] transition-colors text-xs md:text-sm flex items-center"
            >
              <Download className="h-3.5 w-3.5 md:h-4 md:w-4 mr-1.5" />
              <span className="hidden xs:inline">Export</span>
            </button>
            
            <button
              onClick={() => {
                setEditingTransaction(null);
                resetNewTransaction();
                setShowAddModal(true);
              }}
              className="px-3 md:px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-xs md:text-sm flex items-center"
            >
              <Plus className="h-3.5 w-3.5 md:h-4 md:w-4 mr-1.5" />
              <span className="hidden xs:inline">Add</span>
              <span className="xs:hidden">New</span>
            </button>
          </div>
        </div>

        {/* Summary Cards - Horizontal scroll on mobile */}
        <div className="flex md:grid md:grid-cols-3 gap-3 mb-4 md:mb-8 overflow-x-auto pb-2 md:pb-0 scrollbar-hide">
          <div className="flex-none w-[160px] md:w-auto bg-[#0F0F0F] border border-[#2A2A2A] rounded-xl p-4 md:p-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs md:text-sm text-[#6A6A6A]">Income</span>
              <div className="p-1.5 md:p-2 bg-green-500/10 rounded-lg">
                <TrendingUp className="h-3.5 w-3.5 md:h-4 md:w-4 text-green-500" />
              </div>
            </div>
            <span className="text-lg md:text-2xl font-semibold text-green-500">${totalIncome.toFixed(2)}</span>
          </div>

          <div className="flex-none w-[160px] md:w-auto bg-[#0F0F0F] border border-[#2A2A2A] rounded-xl p-4 md:p-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs md:text-sm text-[#6A6A6A]">Expenses</span>
              <div className="p-1.5 md:p-2 bg-red-500/10 rounded-lg">
                <TrendingDown className="h-3.5 w-3.5 md:h-4 md:w-4 text-red-500" />
              </div>
            </div>
            <span className="text-lg md:text-2xl font-semibold text-red-500">${totalExpenses.toFixed(2)}</span>
          </div>

          <div className="flex-none w-[160px] md:w-auto bg-[#0F0F0F] border border-[#2A2A2A] rounded-xl p-4 md:p-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs md:text-sm text-[#6A6A6A]">Balance</span>
              <div className={`p-1.5 md:p-2 ${balance >= 0 ? 'bg-blue-500/10' : 'bg-red-500/10'} rounded-lg`}>
                <DollarSign className={`h-3.5 w-3.5 md:h-4 md:w-4 ${balance >= 0 ? 'text-blue-500' : 'text-red-500'}`} />
              </div>
            </div>
            <span className={`text-lg md:text-2xl font-semibold ${balance >= 0 ? 'text-blue-500' : 'text-red-500'}`}>
              ${balance.toFixed(2)}
            </span>
          </div>
        </div>

        {/* Charts View - Mobile Optimized */}
        {view === 'chart' && (
          <div className="space-y-4 md:space-y-6 mb-4 md:mb-8">
            {/* Trend Chart - Smaller on mobile */}
            <div className="bg-[#0F0F0F] border border-[#2A2A2A] rounded-xl p-4 md:p-6">
              <h2 className="text-xs md:text-sm font-medium text-[#9A9A9A] mb-3 md:mb-4">7-Day Trend</h2>
              <ResponsiveContainer width="100%" height={200}>
                <AreaChart data={trendData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#2A2A2A" />
                  <XAxis dataKey="date" stroke="#6A6A6A" tick={{ fill: '#9A9A9A', fontSize: 10 }} />
                  <YAxis stroke="#6A6A6A" tick={{ fill: '#9A9A9A', fontSize: 10 }} />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: '#1A1A1A', 
                      border: '1px solid #2A2A2A',
                      borderRadius: '8px',
                      fontSize: '12px'
                    }} 
                  />
                  <Area type="monotone" dataKey="income" stackId="1" stroke="#10B981" fill="#10B981" fillOpacity={0.2} />
                  <Area type="monotone" dataKey="expenses" stackId="1" stroke="#EF4444" fill="#EF4444" fillOpacity={0.2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            {/* Category Chart - Stack on mobile */}
            {categoryData.length > 0 && (
              <div className="bg-[#0F0F0F] border border-[#2A2A2A] rounded-xl p-4 md:p-6">
                <h2 className="text-xs md:text-sm font-medium text-[#9A9A9A] mb-3 md:mb-4">Expense Categories</h2>
                <div className="flex flex-col md:grid md:grid-cols-2 gap-4 md:gap-6">
                  <ResponsiveContainer width="100%" height={180}>
                    <RePieChart>
                      <Pie
                        data={categoryData}
                        cx="50%"
                        cy="50%"
                        innerRadius={40}
                        outerRadius={60}
                        dataKey="value"
                      >
                        {categoryData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </RePieChart>
                  </ResponsiveContainer>
                  
                  {/* Category list - scrollable on mobile */}
                  <div className="space-y-2 max-h-[200px] overflow-y-auto">
                    {categoryData.map((category, index) => (
                      <div key={category.name} className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                          <span className="text-xs md:text-sm text-[#9A9A9A]">{category.name}</span>
                        </div>
                        <span className="text-xs md:text-sm text-[#EDEDED]">${category.value.toFixed(2)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Filters - Mobile Optimized */}
        <div className="bg-[#0F0F0F] border border-[#2A2A2A] rounded-xl p-3 md:p-4 mb-4 md:mb-6">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center text-[#9A9A9A] hover:text-[#EDEDED] text-xs md:text-sm w-full"
          >
            <Filter className="h-3.5 w-3.5 md:h-4 md:w-4 mr-2" />
            <span>Filters</span>
            <ArrowDown className={`h-3 w-3 ml-auto transition-transform ${showFilters ? 'rotate-180' : ''}`} />
          </button>

          {showFilters && (
            <div className="space-y-3 pt-3 mt-3 border-t border-[#2A2A2A]">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-3.5 w-3.5 text-[#6A6A6A]" />
                <input
                  type="text"
                  placeholder="Search..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 bg-[#0A0A0A] border border-[#2A2A2A] rounded-lg text-[#EDEDED] placeholder-[#6A6A6A] text-xs focus:outline-none focus:border-blue-500"
                />
              </div>
              
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                className="w-full px-3 py-2 bg-[#0A0A0A] border border-[#2A2A2A] rounded-lg text-[#EDEDED] text-xs focus:outline-none focus:border-blue-500"
              >
                <option value="all">All Types</option>
                <option value="income">Income</option>
                <option value="expense">Expenses</option>
              </select>
              
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full px-3 py-2 bg-[#0A0A0A] border border-[#2A2A2A] rounded-lg text-[#EDEDED] text-xs focus:outline-none focus:border-blue-500"
              >
                <option value="all">All Categories</option>
                {categories.map(cat => (
                  <option key={cat} value={cat}>{cat.charAt(0).toUpperCase() + cat.slice(1)}</option>
                ))}
              </select>
            </div>
          )}
        </div>

        {/* Transactions List - Mobile Card View */}
        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-6 w-6 border-2 border-[#2A2A2A] border-t-blue-500"></div>
          </div>
        ) : (
          <>
            {/* Mobile Card View */}
            <div className="md:hidden space-y-3">
              {paginatedTransactions.map((transaction) => (
                <div
                  key={transaction.id}
                  className="bg-[#0F0F0F] border border-[#2A2A2A] rounded-xl p-4"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center space-x-3">
                      <div className={`p-2 rounded-lg ${
                        transaction.type === 'income' ? 'bg-green-500/10' : 'bg-red-500/10'
                      }`}>
                        {transaction.type === 'income' ? (
                          <ArrowUp className="h-4 w-4 text-green-500" />
                        ) : (
                          <ArrowDown className="h-4 w-4 text-red-500" />
                        )}
                      </div>
                      <div>
                        <h3 className="text-sm font-medium text-[#EDEDED]">{transaction.description}</h3>
                        <p className="text-xs text-[#6A6A6A] capitalize">{transaction.category}</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => handleEditTransaction(transaction)}
                        className="p-1.5 text-[#6A6A6A] hover:text-blue-500"
                      >
                        <Edit2 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => handleDeleteTransaction(transaction.id)}
                        className="p-1.5 text-[#6A6A6A] hover:text-red-500"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between pt-2 border-t border-[#2A2A2A]">
                    <span className="text-xs text-[#6A6A6A]">
                      {format(new Date(transaction.date), 'MMM dd, yyyy')}
                    </span>
                    <span className={`text-sm font-medium ${
                      transaction.type === 'income' ? 'text-green-500' : 'text-red-500'
                    }`}>
                      {transaction.type === 'income' ? '+' : '-'}${(transaction.amount || 0).toFixed(2)}
                    </span>
                  </div>
                </div>
              ))}

              {/* Mobile Pagination */}
              {filteredTransactions.length > itemsPerPage && (
                <div className="flex items-center justify-between bg-[#0F0F0F] border border-[#2A2A2A] rounded-lg p-3">
                  <button
                    onClick={() => setMobilePage(p => Math.max(1, p - 1))}
                    disabled={mobilePage === 1}
                    className="p-1.5 text-[#6A6A6A] hover:text-[#EDEDED] disabled:opacity-50"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <span className="text-xs text-[#9A9A9A]">
                    Page {mobilePage} of {totalPages}
                  </span>
                  <button
                    onClick={() => setMobilePage(p => Math.min(totalPages, p + 1))}
                    disabled={mobilePage === totalPages}
                    className="p-1.5 text-[#6A6A6A] hover:text-[#EDEDED] disabled:opacity-50"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              )}
            </div>

            {/* Desktop Table View */}
            <div className="hidden md:block bg-[#0F0F0F] border border-[#2A2A2A] rounded-xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-[#2A2A2A]">
                      <th className="text-left py-4 px-6 text-xs font-medium text-[#6A6A6A] uppercase">Description</th>
                      <th className="text-left py-4 px-6 text-xs font-medium text-[#6A6A6A] uppercase">Category</th>
                      <th className="text-left py-4 px-6 text-xs font-medium text-[#6A6A6A] uppercase">Date</th>
                      <th className="text-right py-4 px-6 text-xs font-medium text-[#6A6A6A] uppercase">Amount</th>
                      <th className="text-right py-4 px-6 text-xs font-medium text-[#6A6A6A] uppercase">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#2A2A2A]">
                    {filteredTransactions.map((transaction) => (
                      <tr key={transaction.id} className="hover:bg-[#1A1A1A] transition-colors group">
                        <td className="py-4 px-6">
                          <div className="flex items-center space-x-3">
                            <div className={`p-1.5 rounded-md ${
                              transaction.type === 'income' ? 'bg-green-500/10' : 'bg-red-500/10'
                            }`}>
                              {transaction.type === 'income' ? (
                                <ArrowUp className="h-3.5 w-3.5 text-green-500" />
                              ) : (
                                <ArrowDown className="h-3.5 w-3.5 text-red-500" />
                              )}
                            </div>
                            <span className="text-sm text-[#EDEDED]">{transaction.description}</span>
                          </div>
                        </td>
                        <td className="py-4 px-6">
                          <span className="text-sm text-[#9A9A9A] capitalize">{transaction.category}</span>
                        </td>
                        <td className="py-4 px-6">
                          <span className="text-sm text-[#9A9A9A]">
                            {format(new Date(transaction.date), 'MMM dd, yyyy')}
                          </span>
                        </td>
                        <td className="py-4 px-6 text-right">
                          <span className={`text-sm font-medium ${
                            transaction.type === 'income' ? 'text-green-500' : 'text-red-500'
                          }`}>
                            {transaction.type === 'income' ? '+' : '-'}${(transaction.amount || 0).toFixed(2)}
                          </span>
                        </td>
                        <td className="py-4 px-6 text-right">
                          <div className="flex items-center justify-end space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button
                              onClick={() => handleEditTransaction(transaction)}
                              className="p-1 text-[#6A6A6A] hover:text-blue-500 rounded-md hover:bg-[#2A2A2A]"
                            >
                              <Edit2 className="h-3.5 w-3.5" />
                            </button>
                            <button
                              onClick={() => handleDeleteTransaction(transaction.id)}
                              className="p-1 text-[#6A6A6A] hover:text-red-500 rounded-md hover:bg-[#2A2A2A]"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {filteredTransactions.length === 0 && (
                <div className="text-center py-12">
                  <DollarSign className="h-12 w-12 text-[#2A2A2A] mx-auto mb-3" />
                  <p className="text-[#6A6A6A] text-sm">No transactions found</p>
                </div>
              )}
            </div>

            {/* Mobile Empty State */}
            {filteredTransactions.length === 0 && (
              <div className="md:hidden bg-[#0F0F0F] border border-[#2A2A2A] rounded-xl p-8 text-center">
                <DollarSign className="h-10 w-10 text-[#2A2A2A] mx-auto mb-3" />
                <p className="text-[#6A6A6A] text-sm">No transactions found</p>
              </div>
            )}
          </>
        )}

        {/* Add/Edit Modal - Mobile Optimized */}
        {showAddModal && (
          <div className="fixed inset-0 bg-black/70 flex items-end md:items-center justify-center z-50 p-0 md:p-4">
            <div className="bg-[#0F0F0F] border-t md:border border-[#2A2A2A] rounded-t-xl md:rounded-xl w-full max-w-md animate-slide-up md:animate-none">
              <div className="flex items-center justify-between p-4 border-b border-[#2A2A2A]">
                <h2 className="font-medium text-[#EDEDED] text-sm md:text-base">
                  {editingTransaction ? 'Edit Transaction' : 'Add Transaction'}
                </h2>
                <button
                  onClick={() => {
                    setShowAddModal(false);
                    setEditingTransaction(null);
                  }}
                  className="p-1.5 text-[#6A6A6A] hover:text-[#EDEDED] rounded-md hover:bg-[#1A1A1A]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="p-4 space-y-3 max-h-[70vh] overflow-y-auto">
                <input
                  type="text"
                  placeholder="Description"
                  value={newTransaction.description}
                  onChange={(e) => setNewTransaction({...newTransaction, description: e.target.value})}
                  className="w-full px-3 py-2.5 bg-[#0A0A0A] border border-[#2A2A2A] rounded-lg text-[#EDEDED] placeholder-[#6A6A6A] text-sm"
                />

                <input
                  type="number"
                  placeholder="Amount"
                  value={newTransaction.amount}
                  onChange={(e) => setNewTransaction({...newTransaction, amount: e.target.value})}
                  className="w-full px-3 py-2.5 bg-[#0A0A0A] border border-[#2A2A2A] rounded-lg text-[#EDEDED] placeholder-[#6A6A6A] text-sm"
                  min="0"
                  step="0.01"
                />

                <select
                  value={newTransaction.type}
                  onChange={(e) => setNewTransaction({...newTransaction, type: e.target.value})}
                  className="w-full px-3 py-2.5 bg-[#0A0A0A] border border-[#2A2A2A] rounded-lg text-[#EDEDED] text-sm"
                >
                  <option value="expense">Expense</option>
                  <option value="income">Income</option>
                </select>

                <select
                  value={newTransaction.category}
                  onChange={(e) => setNewTransaction({...newTransaction, category: e.target.value})}
                  className="w-full px-3 py-2.5 bg-[#0A0A0A] border border-[#2A2A2A] rounded-lg text-[#EDEDED] text-sm"
                >
                  {categories.map(cat => (
                    <option key={cat} value={cat}>{cat.charAt(0).toUpperCase() + cat.slice(1)}</option>
                  ))}
                </select>

                <input
                  type="date"
                  value={newTransaction.date}
                  onChange={(e) => setNewTransaction({...newTransaction, date: e.target.value})}
                  className="w-full px-3 py-2.5 bg-[#0A0A0A] border border-[#2A2A2A] rounded-lg text-[#EDEDED] text-sm"
                />
              </div>

              <div className="flex justify-end space-x-3 p-4 border-t border-[#2A2A2A]">
                <button
                  onClick={() => {
                    setShowAddModal(false);
                    setEditingTransaction(null);
                  }}
                  className="flex-1 md:flex-none px-4 py-2.5 text-sm text-[#9A9A9A] hover:text-[#EDEDED] rounded-lg hover:bg-[#1A1A1A]"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSaveTransaction}
                  className="flex-1 md:flex-none px-4 py-2.5 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700"
                >
                  {editingTransaction ? 'Update' : 'Add'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      <style jsx>{`
        @keyframes slide-up {
          from {
            transform: translateY(100%);
          }
          to {
            transform: translateY(0);
          }
        }
        .animate-slide-up {
          animation: slide-up 0.3s ease-out;
        }
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
        .scrollbar-hide {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}</style>
    </div>
  );
};

export default Finance;