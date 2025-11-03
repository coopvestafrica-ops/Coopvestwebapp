import { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import DashboardStats from '../components/DashboardStats';
import LoanList from '../components/LoanList';
import SavingsList from '../components/SavingsList';

export default function Dashboard() {
  const [userStats, setUserStats] = useState({
    totalSavings: 0,
    activeLoanAmount: 0,
    savingsInterest: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchUserStats = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) {
          window.location.href = '/login';
          return;
        }

        const response = await fetch('http://localhost:5000/api/members/stats', {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!response.ok) {
          throw new Error('Failed to fetch user stats');
        }

        const data = await response.json();
        setUserStats(data);
      } catch (error) {
        console.error('Failed to fetch user stats:', error);
        setError(error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchUserStats();
  }, []);

  if (loading) {
    return (
      <Layout>
        <div className="container flex items-center justify-center p-4">
          <div>Loading...</div>
        </div>
      </Layout>
    );
  }

  if (error) {
    return (
      <Layout>
        <div className="container flex items-center justify-center p-4">
          <div className="text-danger">{error}</div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="container p-4">
        <h1 className="mb-4">Dashboard</h1>
        
        <DashboardStats stats={userStats} />
        
        <div className="grid grid-cols-2 mt-4">
          <div>
            <h2 className="mb-4">Recent Loans</h2>
            <LoanList />
          </div>
          <div>
            <h2 className="mb-4">Recent Savings</h2>
            <SavingsList />
          </div>
        </div>
      </div>
    </Layout>
  );
}