import React from 'react';
import { Eye, MessageCircle, ThumbsUp, Users, Calendar, Clock } from 'lucide-react';
import { VideoData } from '../types';
import { BarChart, Bar, ResponsiveContainer, XAxis, Tooltip } from 'recharts';

const StatCard = ({ icon: Icon, label, value, colorClass }: any) => (
  <div className="bg-surface border border-border rounded-2xl p-4 flex flex-col justify-between hover:border-primary/50 transition-colors group">
    <div className="flex items-center justify-between mb-2">
      <div className={`p-2 rounded-lg ${colorClass} bg-opacity-10 group-hover:bg-opacity-20 transition-all`}>
        <Icon className={`w-5 h-5 ${colorClass.replace('bg-', 'text-')}`} />
      </div>
    </div>
    <div>
      <h3 className="text-2xl font-bold text-textMain">{typeof value === 'number' ? value.toLocaleString() : value}</h3>
      <p className="text-xs text-textMuted font-medium">{label}</p>
    </div>
  </div>
);

export const VideoStats: React.FC<{ data: VideoData }> = ({ data }) => {
  // Normalize numbers for chart
  const viewCount = Number(data.viewCount) || 0;
  const likeCount = Number(data.likes) || 0;
  const commentCount = Number(data.commentCount) || 0;

  const chartData = [
    { name: 'Views', value: viewCount },
    { name: 'Likes', value: likeCount },
    { name: 'Comments', value: commentCount },
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
      {/* Left: Thumbnail & Channel Info */}
      <div className="lg:col-span-1 space-y-6">
        <div className="relative aspect-video rounded-2xl overflow-hidden border border-border shadow-2xl group">
            <img 
              src={data.snippet} 
              alt={data.title} 
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" 
            />
            <div className="absolute bottom-2 right-2 bg-black/80 backdrop-blur-sm px-2 py-1 rounded text-xs font-mono">
                {data.duration.replace('PT', '').replace('H', ':').replace('M', ':').replace('S', '')}
            </div>
        </div>
        
        <div className="bg-surface border border-border rounded-2xl p-5">
            <h2 className="text-lg font-bold text-textMain leading-snug mb-2 line-clamp-2">{data.title}</h2>
            <div className="flex items-center gap-3 mt-4 pt-4 border-t border-border">
                <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold text-lg flex-shrink-0">
                    {data.channelName.charAt(0)}
                </div>
                <div>
                    <p className="text-sm font-semibold text-textMain">{data.channelName}</p>
                    <p className="text-sm font-medium text-textMuted flex items-center gap-1.5 mt-0.5">
                        <Users className="w-4 h-4" />
                        {Number(data.numberOfSubscribers).toLocaleString()} subs
                    </p>
                </div>
            </div>
        </div>
      </div>

      {/* Right: Stats Grid & Chart */}
      <div className="lg:col-span-2 flex flex-col gap-6">
        {/* Top Stats Row */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard 
            icon={Eye} 
            label="Total Views" 
            value={data.viewCount} 
            colorClass="bg-blue-500 text-blue-500" 
          />
          <StatCard 
            icon={ThumbsUp} 
            label="Likes" 
            value={data.likes} 
            colorClass="bg-green-500 text-green-500" 
          />
          <StatCard 
            icon={MessageCircle} 
            label="Comments" 
            value={data.commentCount} 
            colorClass="bg-orange-500 text-orange-500" 
          />
           <StatCard 
            icon={Calendar} 
            label="Published" 
            value={new Date(data.publishDate).toLocaleDateString()} 
            colorClass="bg-purple-500 text-purple-500" 
          />
        </div>

        {/* Chart Section */}
        <div className="flex-1 bg-surface border border-border rounded-2xl p-6 min-h-[300px] flex flex-col">
            <h3 className="text-sm font-semibold text-textMuted mb-4">Engagement Distribution (Log Scale)</h3>
            <div className="flex-1 w-full h-full">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData}>
                        <XAxis 
                            dataKey="name" 
                            stroke="#52525B" 
                            fontSize={12} 
                            tickLine={false} 
                            axisLine={false} 
                        />
                        <Tooltip 
                            cursor={{fill: '#27272A'}}
                            contentStyle={{ backgroundColor: '#18181B', borderColor: '#27272A', borderRadius: '8px' }}
                            itemStyle={{ color: '#FAFAFA' }}
                        />
                        <Bar 
                            dataKey="value" 
                            fill="#8B5CF6" 
                            radius={[4, 4, 0, 0]} 
                            barSize={60}
                        />
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </div>
      </div>
    </div>
  );
};