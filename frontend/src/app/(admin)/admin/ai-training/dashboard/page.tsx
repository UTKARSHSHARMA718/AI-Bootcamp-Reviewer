import NavigationAnimation from "@/common/components/NavigationAnimation";

const page = () => {
  return (
    <NavigationAnimation>
      <ComingSoon />
    </NavigationAnimation>
  );
};

export default page;

function ComingSoon() {
  return (
    <div className="flex-1 bg-gradient-to-br from-zinc-50 via-white to-indigo-50 flex items-center justify-center px-6">
      <div className="max-w-md w-full text-center">
        {/* Icon / Logo Section */}
        <div className="flex justify-center mb-8">
          <div className="relative">
            <div className="w-24 h-24 bg-gradient-to-br from-indigo-500 to-violet-600 rounded-3xl flex items-center justify-center shadow-xl shadow-indigo-500/20">
              <span className="text-5xl">🚀</span>
            </div>
            <div className="absolute -top-2 -right-2 w-8 h-8 bg-white rounded-2xl flex items-center justify-center shadow-md">
              <span className="text-xl">⏳</span>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <h1 className="text-4xl font-semibold text-gray-900 mb-3 tracking-tight">
          Coming Soon
        </h1>

        <p className="text-lg text-gray-600 mb-8 leading-relaxed">
          We're working hard to bring this feature to you.
          <br />
          Please check back later.
        </p>

        {/* Decorative Line */}
        <div className="w-16 h-0.5 bg-gradient-to-r from-transparent via-indigo-400 to-transparent mx-auto mb-8" />

        {/* Additional Info */}
        <div className="text-sm text-gray-500">
          Thank you for your patience ✨
        </div>
      </div>
    </div>
  );
}
