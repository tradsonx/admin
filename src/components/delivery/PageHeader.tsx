import React from "react";
import PageBreadCrumb from "@/components/common/PageBreadCrumb";

interface PageHeaderProps {
  title: string;
  description?: string;
}

const PageHeader: React.FC<PageHeaderProps> = ({ title, description }) => {
  return (
    <>
      <PageBreadCrumb pageTitle={title} />
      {description && (
        <p className="mb-6 text-sm text-gray-500 dark:text-gray-400">
          {description}
        </p>
      )}
    </>
  );
};

export default PageHeader;
