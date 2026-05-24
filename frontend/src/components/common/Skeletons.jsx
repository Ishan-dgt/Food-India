import React from 'react';

export const RestaurantCardSkeleton = () => (
  <div className="card overflow-hidden">
    <div className="h-44 shimmer" />
    <div className="p-4 space-y-3">
      <div className="flex justify-between">
        <div className="h-5 w-2/3 shimmer rounded-lg" />
        <div className="h-5 w-12 shimmer rounded-lg" />
      </div>
      <div className="h-4 w-1/2 shimmer rounded-lg" />
      <div className="flex justify-between pt-2">
        <div className="h-3 w-16 shimmer rounded" />
        <div className="h-3 w-24 shimmer rounded" />
        <div className="h-3 w-14 shimmer rounded" />
      </div>
    </div>
  </div>
);

export const FoodCardSkeleton = () => (
  <div className="flex gap-3 p-4 bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700">
    <div className="flex-1 space-y-2">
      <div className="h-4 w-4 shimmer rounded-sm" />
      <div className="h-5 w-3/4 shimmer rounded-lg" />
      <div className="h-3 w-full shimmer rounded" />
      <div className="h-3 w-2/3 shimmer rounded" />
      <div className="h-5 w-20 shimmer rounded-lg mt-2" />
    </div>
    <div className="flex-shrink-0 space-y-2">
      <div className="w-24 h-20 shimmer rounded-xl" />
      <div className="w-24 h-7 shimmer rounded-lg" />
    </div>
  </div>
);

export const OrderCardSkeleton = () => (
  <div className="card p-4 space-y-3">
    <div className="flex justify-between">
      <div className="h-5 w-1/3 shimmer rounded-lg" />
      <div className="h-5 w-20 shimmer rounded-full" />
    </div>
    <div className="h-4 w-1/2 shimmer rounded" />
    <div className="h-4 w-2/3 shimmer rounded" />
    <div className="flex justify-between pt-2">
      <div className="h-8 w-28 shimmer rounded-lg" />
      <div className="h-8 w-20 shimmer rounded-lg" />
    </div>
  </div>
);

export const ProfileSkeleton = () => (
  <div className="space-y-4">
    <div className="flex items-center gap-4">
      <div className="w-20 h-20 shimmer rounded-full" />
      <div className="space-y-2">
        <div className="h-6 w-40 shimmer rounded-lg" />
        <div className="h-4 w-56 shimmer rounded" />
      </div>
    </div>
    <div className="grid grid-cols-2 gap-4">
      {[...Array(4)].map((_, i) => (
        <div key={i} className="h-14 shimmer rounded-xl" />
      ))}
    </div>
  </div>
);
