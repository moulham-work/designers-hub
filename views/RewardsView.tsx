
import React, { useState } from 'react';
import { MOCK_REWARDS, CURRENT_USER } from '../constants';
import { Reward, User, UserRole } from '../types';

interface RewardsViewProps {
  user: User;
}

const RewardsView: React.FC<RewardsViewProps> = ({ user }) => {
  const [rewards, setRewards] = useState<Reward[]>(MOCK_REWARDS);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingReward, setEditingReward] = useState<Reward | null>(null);

  const isAdmin = user.role === UserRole.ADMIN;

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    pointsCost: '',
    image: 'https://picsum.photos/seed/gift/400/300'
  });

  const handleOpenModal = (reward?: Reward) => {
    if (!isAdmin) return;
    if (reward) {
      setEditingReward(reward);
      setFormData({
        title: reward.title,
        description: reward.description,
        pointsCost: reward.pointsCost.toString(),
        image: reward.image
      });
    } else {
      setEditingReward(null);
      setFormData({ title: '', description: '', pointsCost: '', image: 'https://picsum.photos/seed/gift/400/300' });
    }
    setIsModalOpen(true);
  };

  const handleSave = () => {
    if (editingReward) {
      setRewards(prev => prev.map(r => r.id === editingReward.id ? { ...r, ...formData, pointsCost: parseInt(formData.pointsCost) } : r));
    } else {
      const newReward: Reward = {
        id: `rew-${Math.random().toString(36).substr(2, 9)}`,
        title: formData.title,
        description: formData.description,
        pointsCost: parseInt(formData.pointsCost),
        image: formData.image
      };
      setRewards([...rewards, newReward]);
    }
    setIsModalOpen(false);
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Remove this reward from the catalog?')) {
      setRewards(prev => prev.filter(r => r.id !== id));
    }
  };

  return (
    <div className="space-y-10">
      <div className="bg-gradient-to-br from-indigo-600 to-violet-700 p-10 rounded-3xl text-white relative overflow-hidden shadow-xl">
        <div className="relative z-10">
          <h1 className="text-4xl font-bold serif mb-4">Elevate Your Practice</h1>
          <p className="text-indigo-100 text-lg max-w-lg">
            Redeem points for exclusive perks. You have <span className="text-white font-bold">{user.points?.toLocaleString() || 0}</span> points.
          </p>
          {isAdmin && (
            <button onClick={() => handleOpenModal()} className="mt-8 bg-white text-indigo-600 px-8 py-3 rounded-xl font-bold hover:bg-indigo-50 transition-all shadow-lg">+ Create New Reward</button>
          )}
        </div>
        <div className="absolute top-[-50px] right-[-50px] w-96 h-96 bg-white/10 rounded-full blur-3xl"></div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {rewards.map(reward => (
          <div key={reward.id} className="bg-white rounded-2xl border border-slate-200 overflow-hidden flex shadow-sm group">
            <img src={reward.image} className="w-1/3 object-cover" alt="" />
            <div className="p-6 flex-1 flex flex-col justify-between relative">
              {isAdmin && (
                <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                   <button onClick={() => handleOpenModal(reward)} className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg></button>
                   <button onClick={() => handleDelete(reward.id)} className="p-2 text-red-600 hover:bg-red-50 rounded-lg"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg></button>
                </div>
              )}
              <div>
                <h3 className="text-lg font-bold text-slate-900 mb-2">{reward.title}</h3>
                <p className="text-sm text-slate-500">{reward.description}</p>
              </div>
              <div className="mt-6 flex items-center justify-between">
                <div className="flex items-center gap-1 text-indigo-600 font-bold tracking-tighter">
                  <span className="text-2xl">{reward.pointsCost}</span> <span className="text-xs uppercase">pts</span>
                </div>
                <button className={`px-6 py-2 rounded-lg text-sm font-bold ${ (user.points || 0) >= reward.pointsCost ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-400'}`}>Redeem</button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {isModalOpen && isAdmin && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-[2.5rem] w-full max-w-md shadow-2xl overflow-hidden p-8">
            <h3 className="text-2xl font-bold mb-6 serif">{editingReward ? 'Edit Reward' : 'New Reward Item'}</h3>
            <div className="space-y-4">
              <input className="w-full p-4 bg-slate-50 border rounded-2xl" placeholder="Reward Title" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} />
              <textarea className="w-full p-4 bg-slate-50 border rounded-2xl h-24" placeholder="Description" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} />
              <input type="number" className="w-full p-4 bg-slate-50 border rounded-2xl" placeholder="Points Cost" value={formData.pointsCost} onChange={e => setFormData({...formData, pointsCost: e.target.value})} />
              <div className="flex gap-4">
                <button onClick={() => setIsModalOpen(false)} className="flex-1 py-4 font-bold text-slate-500">Cancel</button>
                <button onClick={handleSave} className="flex-1 py-4 bg-indigo-600 text-white rounded-2xl font-bold shadow-lg">Save Reward</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RewardsView;
