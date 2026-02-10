'use client';

import { useState, useEffect } from 'react';
import { AIConfig } from '@/lib/database';

interface ConfigFormData {
  provider: 'openai' | 'ollama' | 'custom';
  openai_api_key: string;
  openai_model: string;
  ollama_base_url: string;
  ollama_model: string;
  custom_api_key: string;
  custom_base_url: string;
  custom_model: string;
}

export default function ConfigPage() {
  const [configs, setConfigs] = useState<AIConfig[]>([]);
  const [activeConfig, setActiveConfig] = useState<AIConfig | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingConfig, setEditingConfig] = useState<AIConfig | null>(null);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const [formData, setFormData] = useState<ConfigFormData>({
    provider: 'openai',
    openai_api_key: '',
    openai_model: 'gpt-3.5-turbo',
    ollama_base_url: 'http://localhost:11434/v1',
    ollama_model: 'llama2',
    custom_api_key: '',
    custom_base_url: '',
    custom_model: ''
  });

  useEffect(() => {
    fetchConfigs();
    fetchActiveConfig();
  }, []);

  const fetchConfigs = async () => {
    try {
      const response = await fetch('/api/config');
      const data = await response.json();
      setConfigs(data.configs || []);
    } catch (error) {
      console.error('Error fetching configs:', error);
      showMessage('error', 'Failed to fetch configurations');
    }
  };

  const fetchActiveConfig = async () => {
    try {
      const response = await fetch('/api/config?active=true');
      const data = await response.json();
      setActiveConfig(data.config);
    } catch (error) {
      console.error('Error fetching active config:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const showMessage = (type: 'success' | 'error', text: string) => {
    setMessage({ type, text });
    setTimeout(() => setMessage(null), 5000);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const url = editingConfig ? '/api/config' : '/api/config';
      const method = editingConfig ? 'PUT' : 'POST';
      
      const payload = editingConfig 
        ? { ...formData, id: editingConfig.id }
        : formData;

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (response.ok) {
        showMessage('success', editingConfig ? 'Configuration updated successfully' : 'Configuration saved successfully');
        setShowForm(false);
        setEditingConfig(null);
        resetForm();
        fetchConfigs();
        fetchActiveConfig();
      } else {
        const error = await response.json();
        showMessage('error', error.error || 'Failed to save configuration');
      }
    } catch (error) {
      console.error('Error saving config:', error);
      showMessage('error', 'Failed to save configuration');
    }
  };

  const handleEdit = (config: AIConfig) => {
    setEditingConfig(config);
    setFormData({
      provider: config.provider,
      openai_api_key: config.openai_api_key || '',
      openai_model: config.openai_model || 'gpt-3.5-turbo',
      ollama_base_url: config.ollama_base_url || 'http://localhost:11434/v1',
      ollama_model: config.ollama_model || 'llama2',
      custom_api_key: config.custom_api_key || '',
      custom_base_url: config.custom_base_url || '',
      custom_model: config.custom_model || ''
    });
    setShowForm(true);
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this configuration?')) return;

    try {
      const response = await fetch(`/api/config?id=${id}`, { method: 'DELETE' });
      
      if (response.ok) {
        showMessage('success', 'Configuration deleted successfully');
        fetchConfigs();
        fetchActiveConfig();
      } else {
        const error = await response.json();
        showMessage('error', error.error || 'Failed to delete configuration');
      }
    } catch (error) {
      console.error('Error deleting config:', error);
      showMessage('error', 'Failed to delete configuration');
    }
  };

  const handleActivate = async (id: number) => {
    try {
      const response = await fetch('/api/config/activate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id })
      });

      if (response.ok) {
        showMessage('success', 'Configuration activated successfully');
        fetchConfigs();
        fetchActiveConfig();
      } else {
        const error = await response.json();
        showMessage('error', error.error || 'Failed to activate configuration');
      }
    } catch (error) {
      console.error('Error activating config:', error);
      showMessage('error', 'Failed to activate configuration');
    }
  };

  const resetForm = () => {
    setFormData({
      provider: 'openai',
      openai_api_key: '',
      openai_model: 'gpt-3.5-turbo',
      ollama_base_url: 'http://localhost:11434/v1',
      ollama_model: 'llama2',
      custom_api_key: '',
      custom_base_url: '',
      custom_model: ''
    });
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingConfig(null);
    resetForm();
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-lg">Loading configurations...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex justify-between items-center mb-6">
            <h1 className="text-2xl font-bold text-gray-900">AI Provider Configuration</h1>
            <button
              onClick={() => setShowForm(true)}
              className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors"
            >
              Add New Configuration
            </button>
          </div>

          {message && (
            <div className={`mb-4 p-4 rounded-md ${
              message.type === 'success' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
            }`}>
              {message.text}
            </div>
          )}

          {/* Active Configuration Display */}
          {activeConfig && (
            <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-md">
              <h2 className="text-lg font-semibold text-green-800 mb-2">Active Configuration</h2>
              <div className="text-sm text-green-700">
                <p><strong>Provider:</strong> {activeConfig.provider.toUpperCase()}</p>
                {activeConfig.provider === 'openai' && (
                  <p><strong>Model:</strong> {activeConfig.openai_model}</p>
                )}
                {activeConfig.provider === 'ollama' && (
                  <>
                    <p><strong>Base URL:</strong> {activeConfig.ollama_base_url}</p>
                    <p><strong>Model:</strong> {activeConfig.ollama_model}</p>
                  </>
                )}
                {activeConfig.provider === 'custom' && (
                  <>
                    <p><strong>Base URL:</strong> {activeConfig.custom_base_url}</p>
                    <p><strong>Model:</strong> {activeConfig.custom_model}</p>
                  </>
                )}
              </div>
            </div>
          )}

          {/* Configuration Form */}
          {showForm && (
            <div className="mb-6 p-6 bg-gray-50 border rounded-md">
              <h2 className="text-lg font-semibold mb-4">
                {editingConfig ? 'Edit Configuration' : 'Add New Configuration'}
              </h2>
              
              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Provider Selection */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    AI Provider
                  </label>
                  <select
                    value={formData.provider}
                    onChange={(e) => setFormData({ ...formData, provider: e.target.value as any })}
                    className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="openai">OpenAI</option>
                    <option value="ollama">Ollama (Local)</option>
                    <option value="custom">Custom Provider</option>
                  </select>
                </div>

                {/* OpenAI Configuration */}
                {formData.provider === 'openai' && (
                  <>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        OpenAI API Key *
                      </label>
                      <input
                        type="password"
                        value={formData.openai_api_key}
                        onChange={(e) => setFormData({ ...formData, openai_api_key: e.target.value })}
                        className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        placeholder="sk-..."
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Model
                      </label>
                      <select
                        value={formData.openai_model}
                        onChange={(e) => setFormData({ ...formData, openai_model: e.target.value })}
                        className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      >
                        <option value="gpt-3.5-turbo">GPT-3.5 Turbo</option>
                        <option value="gpt-4">GPT-4</option>
                        <option value="gpt-4-turbo-preview">GPT-4 Turbo</option>
                      </select>
                    </div>
                  </>
                )}

                {/* Ollama Configuration */}
                {formData.provider === 'ollama' && (
                  <>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Base URL
                      </label>
                      <input
                        type="url"
                        value={formData.ollama_base_url}
                        onChange={(e) => setFormData({ ...formData, ollama_base_url: e.target.value })}
                        className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        placeholder="http://localhost:11434/v1"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Model
                      </label>
                      <input
                        type="text"
                        value={formData.ollama_model}
                        onChange={(e) => setFormData({ ...formData, ollama_model: e.target.value })}
                        className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        placeholder="llama2, mistral, codellama, etc."
                      />
                    </div>
                  </>
                )}

                {/* Custom Provider Configuration */}
                {formData.provider === 'custom' && (
                  <>
                    <div>
                      <label className="block text-sm font-medium mb-1">
                        API Key *
                      </label>
                      <input
                        type="password"
                        value={formData.custom_api_key}
                        onChange={(e) => setFormData({ ...formData, custom_api_key: e.target.value })}
                        className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Base URL *
                      </label>
                      <input
                        type="url"
                        value={formData.custom_base_url}
                        onChange={(e) => setFormData({ ...formData, custom_base_url: e.target.value })}
                        className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        placeholder="https://your-custom-endpoint.com/v1"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Model
                      </label>
                      <input
                        type="text"
                        value={formData.custom_model}
                        onChange={(e) => setFormData({ ...formData, custom_model: e.target.value })}
                        className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        placeholder="model-name"
                      />
                    </div>
                  </>
                )}

                <div className="flex gap-2">
                  <button
                    type="submit"
                    className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors"
                  >
                    {editingConfig ? 'Update Configuration' : 'Save Configuration'}
                  </button>
                  <button
                    type="button"
                    onClick={handleCancel}
                    className="bg-gray-300 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-400 transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Configurations List */}
          <div>
            <h2 className="text-lg font-semibold mb-4">Saved Configurations</h2>
            
            {configs.length === 0 ? (
              <p className="text-gray-500 text-center py-8">
                No configurations found. Add your first configuration to get started.
              </p>
            ) : (
              <div className="space-y-3">
                {configs.map((config) => (
                  <div
                    key={config.id}
                    className={`p-4 border rounded-md ${
                      config.is_active ? 'border-green-300 bg-green-50' : 'border-gray-200 bg-white'
                    }`}
                  >
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <h3 className="font-medium text-gray-900">
                            {config.provider.toUpperCase()}
                          </h3>
                          {config.is_active && (
                            <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded-full">
                              Active
                            </span>
                          )}
                        </div>
                        
                        <div className="text-sm text-gray-600 space-y-1">
                          {config.provider === 'openai' && (
                            <>
                              <p>Model: {config.openai_model}</p>
                              <p>API Key: {config.openai_api_key ? '••••••••' : 'Not set'}</p>
                            </>
                          )}
                          {config.provider === 'ollama' && (
                            <>
                              <p>Base URL: {config.ollama_base_url}</p>
                              <p>Model: {config.ollama_model}</p>
                            </>
                          )}
                          {config.provider === 'custom' && (
                            <>
                              <p>Base URL: {config.custom_base_url}</p>
                              <p>Model: {config.custom_model}</p>
                              <p>API Key: {config.custom_api_key ? '••••••••' : 'Not set'}</p>
                            </>
                          )}
                          <p className="text-xs text-gray-400">
                            Created: {new Date(config.created_at!).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      
                      <div className="flex gap-2 ml-4">
                        {!config.is_active && (
                          <button
                            onClick={() => handleActivate(config.id!)}
                            className="bg-green-600 text-white px-3 py-1 text-sm rounded hover:bg-green-700 transition-colors"
                          >
                            Activate
                          </button>
                        )}
                        <button
                          onClick={() => handleEdit(config)}
                          className="bg-blue-600 text-white px-3 py-1 text-sm rounded hover:bg-blue-700 transition-colors"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(config.id!)}
                          className="bg-red-600 text-white px-3 py-1 text-sm rounded hover:bg-red-700 transition-colors"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Information Section */}
          <div className="mt-8 p-4 bg-blue-50 border border-blue-200 rounded-md">
            <h3 className="font-medium text-blue-900 mb-2">Important Notes:</h3>
            <ul className="text-sm text-blue-800 space-y-1">
              <li>• Audio transcription (Whisper) only works with OpenAI provider</li>
              <li>• For Ollama, ensure it's running locally and the model is installed</li>
              <li>• Custom providers must be OpenAI-compatible (same API format)</li>
              <li>• Only one configuration can be active at a time</li>
              <li>• API keys are stored securely in the local database</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}