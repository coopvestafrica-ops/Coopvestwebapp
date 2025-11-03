import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Layout from '../components/Layout';
import ProfileForm from '../components/profile/ProfileForm';
import EmploymentVerification from '../components/profile/EmploymentVerification';

const ProfilePage = () => {
  const router = useRouter();
  const [user, setUser] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');

    if (!token || !userData) {
      router.push('/login');
      return;
    }

    setUser(JSON.parse(userData));
  }, [router]);

  if (!user) {
    return (
      <Layout>
        <div className="container flex items-center justify-center p-4">
          <div>Loading...</div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="container p-4">
        <div className="grid grid-cols-3">
          <div>
            <div className="p-4">
              <h3 className="mb-2">Profile</h3>
              <p className="text-secondary">
                Manage your account information and verification status.
              </p>
            </div>
          </div>
          <div className="col-span-2">
            <ProfileForm user={user} />
          </div>
        </div>

        <div className="mt-4">
          <hr />
        </div>

        <div className="grid grid-cols-3 mt-4">
          <div>
            <div className="p-4">
              <h3 className="mb-2">Employment Verification</h3>
              <p className="text-secondary">
                Verify your employment status to access all features.
              </p>
            </div>
          </div>
          <div className="col-span-2">
            <EmploymentVerification user={user} />
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default ProfilePage;