const colorMap = {
  blue: 'text-primary-700 bg-primary-50 dark:bg-primary-950 dark:text-primary-300',
  green: 'text-success-dark bg-success-light dark:bg-green-950 dark:text-green-300',
  red: 'text-danger-dark bg-danger-light dark:bg-red-950 dark:text-red-300',
  yellow: 'text-warning-dark bg-warning-light dark:bg-yellow-950 dark:text-yellow-300',
  gray: 'text-gray-700 bg-gray-100 dark:bg-gray-800 dark:text-gray-300',
};

const StatCard = ({ icon: Icon, label, value, color = 'blue', hint }) => (
  <div className="card animate-slide-up hover:shadow-md hover:-translate-y-0.5">
    <div className="flex items-center justify-between">
      <div>
        <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">{label}</p>
        <p className="text-2xl font-bold mt-1 text-gray-900 dark:text-white">{value}</p>
        {hint && <p className="text-xs text-gray-400 mt-1">{hint}</p>}
      </div>
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${colorMap[color]}`}>
        <Icon size={22} />
      </div>
    </div>
  </div>
);

export default StatCard;
