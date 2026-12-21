
import { useEffect, useState } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigate, useParams } from 'react-router';
import axiosClient from '../utils/axiosClient';

// Same validation schema as AdminPanel
const problemSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  description: z.string().min(1, 'Description is required'),
  difficulty: z.enum(['easy', 'medium', 'hard']),
  tags: z.array(
    z.enum([
      'array',
      'string',
      'linkedlist',
      'graph',
      'dp',
      'tree',
      'binary-search',
      'backtracking',
      'stack',
      'queue',
      'greedy',
      'hash-table',
      'sliding-window',
      'two-pointers'
    ])
  ).min(1, 'At least one tag is required'),

  visibleTestCases: z.array(
    z.object({
      input: z.string().min(1, 'Input is required'),
      output: z.string().min(1, 'Output is required'),
      explanation: z.string().min(1, 'Explanation is required')
    })
  ).min(1, 'At least one visible test case required'),

  hiddenTestCases: z.array(
    z.object({
      input: z.string().min(1, 'Input is required'),
      output: z.string().min(1, 'Output is required')
    })
  ).min(1, 'At least one hidden test case required'),

  startCode: z.array(
    z.object({
      language: z.enum(['C++', 'Java', 'JavaScript', 'Python']),
      initialCode: z.string().min(1, 'Initial code is required')
    })
  ).length(4)
  .refine(
  items => ['C++', 'Java', 'JavaScript', 'Python'].every(
    lang => items.some(item => item.language === lang)
  ),
  'C++, Java, python and JavaScript are all required'
),

  referenceSolution: z.array(
    z.object({
      language: z.enum(['C++', 'Java', 'JavaScript', 'Python']),
      completeCode: z.string().min(1, 'Complete code is required')
    })
  ).length(4)
  .refine(
  items => ['C++', 'Java', 'JavaScript', 'Python'].every(
    lang => items.some(item => item.language === lang)
  ),
  'C++, Java and JavaScript, python are all required'
),

});

const defaultValues = {
  title: '',
  description: '',
  difficulty: 'easy',
  tags: [],
  visibleTestCases: [],
  hiddenTestCases: [],
  startCode: [
    { language: 'C++', initialCode: '' },
    { language: 'Java', initialCode: '' },
    { language: 'JavaScript', initialCode: '' },
    { language: 'Python', initialCode: '' }
  ],
  referenceSolution: [
    { language: 'C++', completeCode: '' },
    { language: 'Java', completeCode: '' },
    { language: 'JavaScript', completeCode: '' },
    { language: 'Python', completeCode: '' }
  ]
};

function UpdateProblem() {
  const { problemId } = useParams();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState('');

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting }
  } = useForm({
    resolver: zodResolver(problemSchema),
    defaultValues
  });

  const {
    fields: visibleFields,
    append: appendVisible,
    remove: removeVisible
  } = useFieldArray({
    control,
    name: 'visibleTestCases'
  });

  const {
    fields: hiddenFields,
    append: appendHidden,
    remove: removeHidden
  } = useFieldArray({
    control,
    name: 'hiddenTestCases'
  });

  // Fetch existing problem and prefill form
  useEffect(() => {
    const fetchProblem = async () => {
      try {
        setLoading(true);

        // PLACEHOLDER: Replace with your GET route
        const { data } = await axiosClient.get(
          `/problem/adminproblemById/${problemId}`
        );

        // If your backend sends { problem: {...} }, this handles it too.
        const problem = data.problem || data;

        // Match code entries by language, not by array position.
        const languages = ['C++', 'Java', 'JavaScript', 'Python'];

        console.log("API Response:", data);
console.log("Problem Object:", problem);
console.log("Hidden Test Cases:", problem.hiddenTestCases);

        reset({
          title: problem.title || '',
          description: problem.description || '',
          difficulty: problem.difficulty || 'easy',
          tags: problem.tags || [],

          visibleTestCases: (problem.visibleTestCases || []).map(test => ({
            input: test.input || '',
            output: test.output || '',
            explanation: test.explanation || ''
          })),

          hiddenTestCases: (problem.hiddenTestCases || []).map(test => ({
            input: test.input || '',
            output: test.output || ''
          })),

          startCode: languages.map(language => ({
            language,
            initialCode:
              problem.startCode?.find(
                item => item.language === language
              )?.initialCode || ''
          })),

          referenceSolution: languages.map(language => ({
            language,
            completeCode:
              problem.referenceSolution?.find(
                item => item.language === language
              )?.completeCode || ''
          }))
        });

      } catch (error) {
        console.error('Fetch problem error:', error);
        setFetchError(
          typeof error.response?.data === 'string'
            ? error.response.data
            : error.response?.data?.message || 'Failed to fetch problem'
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProblem();
  }, [problemId, reset]);

  // Update existing problem
  const onSubmit = async (data) => {
    try {
      // PLACEHOLDER: Replace with your PUT/PATCH route
      await axiosClient.put(
        `/problem/update/${problemId}`,
        data
      );

      alert('Problem updated successfully!');
      navigate('/admin/update');

    } catch (error) {
      console.error('Update problem error:', error);

      alert(
        `Error: ${
          error.response?.data?.message ||
          error.response?.data ||
          error.message
        }`
      );
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <span className="loading loading-spinner loading-lg"></span>
      </div>
    );
  }

  if (fetchError) {
    return (
      <div className="alert alert-error shadow-lg my-4">
        <span>{fetchError}</span>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6">

      <h1 className="text-3xl font-bold mb-6">
        Update Problem
      </h1>

      <form onSubmit={handleSubmit(onSubmit, (errors) => {
      console.log("Validation Errors:", errors);
    })} className="space-y-6">

        {/* Basic Information */}
        <div className="card bg-base-100 shadow-lg p-6">
          <h2 className="text-xl font-semibold mb-4">
            Basic Information
          </h2>

          <div className="space-y-4">

            <div className="form-control">
              <label className="label">
                <span className="label-text">Title</span>
              </label>

              <input
                {...register('title')}
                className={`input input-bordered ${
                  errors.title ? 'input-error' : ''
                }`}
              />

              {errors.title && (
                <span className="text-error">
                  {errors.title.message}
                </span>
              )}
            </div>

            <div className="form-control">
              <label className="label">
                <span className="label-text">Description</span>
              </label>

              <textarea
                {...register('description')}
                className={`textarea textarea-bordered h-32 ${
                  errors.description ? 'textarea-error' : ''
                }`}
              />

              {errors.description && (
                <span className="text-error">
                  {errors.description.message}
                </span>
              )}
            </div>

            <div className="flex gap-4">

              <div className="form-control w-1/2">
                <label className="label">
                  <span className="label-text">Difficulty</span>
                </label>

                <select
                  {...register('difficulty')}
                  className="select select-bordered"
                >
                  <option value="easy">Easy</option>
                  <option value="medium">Medium</option>
                  <option value="hard">Hard</option>
                </select>
              </div>

              <div className="form-control w-1/2">
                <label className="label">
                  <span className="label-text font-medium">Tags</span>
                </label>

                <div className="grid grid-cols-2 gap-3 p-4 border border-base-300 rounded-lg bg-base-100 max-h-56 overflow-y-auto">

                  {[
                    'array',
                    'string',
                    'linkedlist',
                    'graph',
                    'dp',
                    'tree',
                    'binary-search',
                    'backtracking',
                    'stack',
                    'queue',
                    'greedy',
                    'hash-table',
                    'sliding-window',
                    'two-pointers'
                  ].map(tag => (
                    <label
                      key={tag}
                      className="flex items-center gap-2 cursor-pointer hover:bg-base-200 p-2 rounded-md"
                    >
                      <input
                        type="checkbox"
                        value={tag}
                        {...register('tags')}
                        className="checkbox checkbox-sm checkbox-primary"
                      />

                      <span className="text-sm capitalize">
                        {tag}
                      </span>
                    </label>
                  ))}

                </div>

                {errors.tags && (
                  <p className="text-error text-xs mt-1">
                    {errors.tags.message}
                  </p>
                )}
              </div>

            </div>
          </div>
        </div>

        {/* Test Cases */}
        <div className="card bg-base-100 shadow-lg p-6">
          <h2 className="text-xl font-semibold mb-4">
            Test Cases
          </h2>

          {/* Visible Test Cases */}
          <div className="space-y-4 mb-6">

            <div className="flex justify-between items-center">
              <h3 className="font-medium">Visible Test Cases</h3>

              <button
                type="button"
                onClick={() =>
                  appendVisible({
                    input: '',
                    output: '',
                    explanation: ''
                  })
                }
                className="btn btn-sm btn-primary"
              >
                Add Visible Case
              </button>
            </div>

            {visibleFields.map((field, index) => (
              <div
                key={field.id}
                className="border p-4 rounded-lg space-y-2"
              >
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => removeVisible(index)}
                    className="btn btn-xs btn-error"
                  >
                    Remove
                  </button>
                </div>

                <input
                  {...register(`visibleTestCases.${index}.input`)}
                  placeholder="Input"
                  className="input input-bordered w-full"
                />

                <input
                  {...register(`visibleTestCases.${index}.output`)}
                  placeholder="Output"
                  className="input input-bordered w-full"
                />

                <textarea
                  {...register(`visibleTestCases.${index}.explanation`)}
                  placeholder="Explanation"
                  className="textarea textarea-bordered w-full"
                />
              </div>
            ))}

          </div>

          {/* Hidden Test Cases */}
          <div className="space-y-4">

            <div className="flex justify-between items-center">
              <h3 className="font-medium">Hidden Test Cases</h3>

              <button
                type="button"
                onClick={() =>
                  appendHidden({
                    input: '',
                    output: ''
                  })
                }
                className="btn btn-sm btn-primary"
              >
                Add Hidden Case
              </button>
            </div>

            {hiddenFields.map((field, index) => (
              <div
                key={field.id}
                className="border p-4 rounded-lg space-y-2"
              >
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => removeHidden(index)}
                    className="btn btn-xs btn-error"
                  >
                    Remove
                  </button>
                </div>

                <input
                  {...register(`hiddenTestCases.${index}.input`)}
                  placeholder="Input"
                  className="input input-bordered w-full"
                />

                <input
                  {...register(`hiddenTestCases.${index}.output`)}
                  placeholder="Output"
                  className="input input-bordered w-full"
                />
              </div>
            ))}

          </div>
        </div>

        {/* Code Templates */}
        <div className="card bg-base-100 shadow-lg p-6">
          <h2 className="text-xl font-semibold mb-4">
            Code Templates
          </h2>

          <div className="space-y-6">

            {['C++', 'Java', 'JavaScript', 'Python'].map((language, index) => (
              <div key={language} className="space-y-2">

                <h3 className="font-medium">
                  {language}
                </h3>

                <div className="form-control">
                  <label className="label">
                    <span className="label-text">Initial Code</span>
                  </label>

                  <div className="bg-base-300 p-4 rounded-lg">
                    <textarea
                      {...register(`startCode.${index}.initialCode`)}
                      className="w-full bg-transparent font-mono"
                      rows={6}
                    />
                  </div>
                </div>

                <div className="form-control">
                  <label className="label">
                    <span className="label-text">Reference Solution</span>
                  </label>

                  <div className="bg-base-300 p-4 rounded-lg">
                    <textarea
                      {...register(`referenceSolution.${index}.completeCode`)}
                      className="w-full bg-transparent font-mono"
                      rows={6}
                    />
                  </div>
                </div>

              </div>
            ))}

          </div>
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="btn btn-primary w-full"
        >
          {isSubmitting ? (
            <span className="loading loading-spinner"></span>
          ) : (
            'Update Problem'
          )}
        </button>

      </form>
    </div>
  );
}

export default UpdateProblem;
