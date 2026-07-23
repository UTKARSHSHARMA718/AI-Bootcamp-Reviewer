"use client";
import { useState } from "react";
import { User } from "../users.type";

const useUsersDatatable = () => {
  const [isSelectDeleteUser, setIsSelectDeleteUser] = useState<User | null>(
    null,
  );
  const [isSelectUserLaunchSession, setIsSelectUserLaunchSession] = useState<User | null>(null);
  const [isSelectEditUser, setIsSelectEditUser] = useState<User | null>(null);
  const [isOpenAddUserModal, setIsOpenAddUserModal] = useState(false);
  const [pagination, setPagination] = useState({
    page: 1,
    perPage: 10,
  });

  return {
    pagination,
    setPagination,
    isSelectDeleteUser,
    setIsSelectDeleteUser,
    isOpenAddUserModal,
    isSelectEditUser,
    isSelectUserLaunchSession,
    setIsSelectUserLaunchSession,
    setIsSelectEditUser,
    setIsOpenAddUserModal,
  };
};

export default useUsersDatatable;
