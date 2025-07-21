import React,{useState} from "react";

const FileViewer = ({ fileId, userEmail }) => {
  const [hasAccess, setHasAccess] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/sharelink/protected/${fileId}/view?email=${userEmail}`)
      .then(res => {
        if (res.ok) {
          setHasAccess(true);
        } else {
          setHasAccess(false);
        }
        setLoading(false);
      });
  }, [fileId, userEmail]);

  const requestAccess = async () => {
    await fetch(`/api/sharelink/${fileId}/request-access`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: userEmail }),
    });
    toast.success("Access request sent.");
  };

  if (loading) return <div>Loading...</div>;

  if (!hasAccess) {
    return (
      <div className="p-8 text-center">
        <h2 className="text-xl font-semibold">Access Required</h2>
        <p>This file is private. You must request access to view it.</p>
        <button onClick={requestAccess} className="mt-4 px-4 py-2 bg-indigo-600 text-white rounded">
          Request Access
        </button>
      </div>
    );
  }

  return (
    <iframe
      src={`/api/sharelink/protected/${fileId}/view?email=${userEmail}`}
      width="100%"
      height="600px"
      title="File Preview"
    />
  );
};

export default FileViewer;