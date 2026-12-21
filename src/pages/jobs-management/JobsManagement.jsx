
import { useState } from 'react'
import './JobsManagement.css'
import JobList from './JobList'
import IndustryManagement from './IndustryManagement'
import LocationManagement from './LocationManagement'
import CompanyManagement from './CompanyManagement'
import CategoryManagement from './CategoryManagement'

function JobsManagement() {

  const [activeTab, setActiveTab] = useState('jobs')

  const tabs = [
    { id: 'jobs', label: 'Jobs' },
    { id: 'companies', label: 'Companies' },
    { id: 'categories', label: 'Categories' },
    { id: 'industries', label: 'Industries' },
    { id: 'locations', label: 'Locations' }
  ]

  return (
    <div className="jobs-management">

      <div className="admin-page-heading">
        <div>
          <h1>Jobs Management</h1>
          <p>Manage job postings, companies and job-related information.</p>
        </div>
      </div>

      <div className="jobs-management-tabs">

        {tabs.map((tab) => (
          <button
            key={tab.id}
            className={activeTab === tab.id ? 'active' : ''}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}

      </div>

      <div className="jobs-management-content">

        {activeTab === 'jobs' && <JobList />}

        {activeTab === 'companies' && <CompanyManagement />}

        {activeTab === 'categories' && <CategoryManagement />}

        {activeTab === 'industries' && <IndustryManagement />}

        {activeTab === 'locations' && <LocationManagement />}

      </div>

    </div>
  )
}

export default JobsManagement
