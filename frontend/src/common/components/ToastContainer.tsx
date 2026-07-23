"use client";

import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const ToastContainerWrapper = () => {
  return (
    <ToastContainer
      position="top-right"
      autoClose={3000}
      hideProgressBar
      newestOnTop
      closeOnClick
      pauseOnHover
      draggable
      theme="light"
      toastClassName={() =>
        "relative flex items-start gap-3 rounded-xl px-4 py-3 shadow-lg border border-gray-200 bg-white text-sm font-medium text-gray-800"
      }
      className="flex items-center gap-2 h-15"
      progressClassName="bg-blue-500"
      closeButton={false}
    />
  );
};

export default ToastContainerWrapper;
