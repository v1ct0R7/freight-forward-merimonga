import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  MouseSensor,
  TouchSensor,
  closestCenter,
  getFirstCollision,
  pointerWithin,
  rectIntersection,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import { sortableKeyboardCoordinates } from "@dnd-kit/sortable";
import { LogOut, Plus, RefreshCw } from "lucide-react";
import { call } from "../api";
import Loading from "../components/common/Loading";
import ConfirmModal from "../components/common/ConfirmModal";
import Toast from "../components/common/Toast";
import { useToast } from "../components/common/useToast";
import { containerName } from "../components/common/format";
import { btnPrimary, btnSecondary } from "../components/common/ui";
import Column from "../components/WorkerPanel/Column";
import PendingList from "../components/WorkerPanel/PendingList";
import OpenContainer from "../components/WorkerPanel/OpenContainer";
import CompletedContainer from "../components/WorkerPanel/CompletedContainer";
import OrderCard from "../components/WorkerPanel/OrderCard";
import ContainerForm from "../components/WorkerPanel/ContainerForm";
import AssignModal from "../components/WorkerPanel/AssignModal";
import RouteFilter from "../components/WorkerPanel/RouteFilter";
import AutoFillModal from "../components/WorkerPanel/AutoFillModal";
import MinimizeAll from "../components/WorkerPanel/MinimizeAll";
import { NO_FILTER, matchesRoute, placeLabel, placeOptions } from "../components/WorkerPanel/routeUtils";
import {
  PENDING,
  buildLists,
  buildOrderMap,
  containerKey,
  findList,
  idFromKey,
  listSpace,
  listToContainerId,
  moveBetweenLists,
  reorderInList,
  whyNotFit,
} from "../components/WorkerPanel/boardUtils";

const REFRESH_EVERY = 30000;

const WorkerPanel = ({ token, workerName, onLogout }) => {
  const [data, setData] = useState(null);
  const [lists, setLists] = useState({ [PENDING]: [] });
  const [activeKey, setActiveKey] = useState(null);
  const [overListKey, setOverListKey] = useState(null);
  const [blocked, setBlocked] = useState(null); // { listKey, reason } when the order does not fit
  const [containerForm, setContainerForm] = useState(null); // { container } when open
  const [assigning, setAssigning] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [filter, setFilter] = useState(NO_FILTER);
  const [autoFilling, setAutoFilling] = useState(false);
  const [minimized, setMinimized] = useState([]); // ids of the minimized containers
  const { toast, showToast } = useToast();

  const originRef = useRef(null);
  const busyRef = useRef(false);
  const lastOverId = useRef(null);
  const recentlyMoved = useRef(false);

  // loads the board and rebuilds the lists from it (the server is the source of truth)
  const fetchBoard = useCallback(async () => {
    const board = await call("/container/board", token);
    if (board.success) {
      setData(board);
      setLists(buildLists(board.pending, board.containers));
    } else {
      showToast(board.message, "error");
    }
  }, [token, showToast]);

  // first load
  useEffect(() => {
    let ignore = false;

    const load = async () => {
      const board = await call("/container/board", token);
      if (ignore) return;
      if (board.success) {
        setData(board);
        setLists(buildLists(board.pending, board.containers));
      } else {
        showToast(board.message, "error");
      }
    };

    load();
    return () => {
      ignore = true;
    };
  }, [token, showToast]);

  // new orders arrive from the main page: refresh now and then (never while dragging)
  useEffect(() => {
    const timer = setInterval(() => {
      if (!busyRef.current) fetchBoard();
    }, REFRESH_EVERY);
    return () => clearInterval(timer);
  }, [fetchBoard]);

  const { ordersByKey, containersByKey, openContainers, completedContainers } = useMemo(() => {
    if (!data) return { ordersByKey: {}, containersByKey: {}, openContainers: [], completedContainers: [] };

    const open = data.containers.filter((c) => c.status === "open");
    return {
      ordersByKey: buildOrderMap(data.pending, data.containers),
      containersByKey: Object.fromEntries(open.map((c) => [containerKey(c.id), c])),
      openContainers: open,
      completedContainers: data.containers
        .filter((c) => c.status === "completed")
        .sort((a, b) => new Date(b.completedAt) - new Date(a.completedAt)),
    };
  }, [data]);

  const { origins, destinations } = useMemo(() => {
    const orders = Object.values(ordersByKey);
    return {
      origins: placeOptions(orders, "origin", filter),
      destinations: placeOptions(orders, "destination", filter),
    };
  }, [ordersByKey, filter]);

  // the pending orders of the chosen route (the dragged order is always visible)
  const visiblePending = lists[PENDING].filter(
    (key) => key === activeKey || matchesRoute(ordersByKey[key], filter),
  );
  const isFiltered = Boolean(filter.origin || filter.destination);

  const toggleMinimized = (id) =>
    setMinimized((ids) => (ids.includes(id) ? ids.filter((other) => other !== id) : [...ids, id]));

  const minimizeAll = (ids, minimize) =>
    setMinimized((current) => [...current.filter((id) => !ids.includes(id)), ...(minimize ? ids : [])]);

  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 5 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  // where is the dragged order? Prefer what is under the pointer; when over a list
  // that has orders, use the closest order inside it so it can be placed between them.
  const collisionDetection = useCallback(
    (args) => {
      const pointer = pointerWithin(args);
      const collisions = pointer.length > 0 ? pointer : rectIntersection(args);
      let overId = getFirstCollision(collisions, "id");

      if (overId != null) {
        if (overId in lists && lists[overId].length > 0) {
          const closest = closestCenter({
            ...args,
            droppableContainers: args.droppableContainers.filter(
              (container) => container.id !== overId && lists[overId].includes(container.id),
            ),
          });
          if (closest.length > 0) overId = closest[0].id;
        }

        lastOverId.current = overId;
        return [{ id: overId }];
      }

      // the layout just changed under the pointer: keep the last known target
      if (recentlyMoved.current) lastOverId.current = args.active.id;
      return lastOverId.current ? [{ id: lastOverId.current }] : [];
    },
    [lists],
  );

  useEffect(() => {
    requestAnimationFrame(() => {
      recentlyMoved.current = false;
    });
  }, [lists]);

  const resetDrag = () => {
    setActiveKey(null);
    setOverListKey(null);
    setBlocked(null);
    lastOverId.current = null;
    originRef.current = null;
  };

  const revert = () => {
    if (data) setLists(buildLists(data.pending, data.containers));
  };

  const handleDragStart = ({ active }) => {
    const list = findList(lists, active.id);
    originRef.current = { list, index: lists[list].indexOf(active.id) };
    busyRef.current = true;
    setActiveKey(active.id);
  };

  const handleDragOver = ({ active, over }) => {
    if (!over) {
      setOverListKey(null);
      setBlocked(null);
      return;
    }

    const overList = findList(lists, over.id);
    const activeList = findList(lists, active.id);
    setOverListKey(overList || null);

    if (!overList || !activeList || overList === activeList) {
      setBlocked(null);
      return;
    }

    // the container does not accept the order, show it in red (it can always go back where it was)
    const reason =
      overList === originRef.current?.list
        ? null
        : whyNotFit(lists, overList, active.id, ordersByKey, containersByKey);
    if (reason) {
      setBlocked({ listKey: overList, reason });
      return;
    }

    setBlocked(null);
    // a minimized container does not show its orders: the order goes in when it is dropped
    if (minimized.includes(listToContainerId(overList))) return;

    const translated = active.rect.current.translated;
    const isBelowOver = translated ? translated.top > over.rect.top + over.rect.height : false;
    recentlyMoved.current = true;
    setLists((current) => moveBetweenLists(current, active.id, overList, over.id, isBelowOver));
  };

  const handleDragEnd = async ({ active, over }) => {
    const origin = originRef.current;
    resetDrag();

    const finish = () => {
      busyRef.current = false;
    };

    if (!over || !origin) {
      revert();
      finish();
      return;
    }

    let finalLists;
    let currentList = findList(lists, active.id);
    const overList = findList(lists, over.id);

    if (!currentList || !overList) {
      revert();
      finish();
      return;
    }

    if (overList !== currentList) {
      // the order was not moved while dragging: it does not fit, or the container is minimized
      const reason =
        overList === origin.list ? null : whyNotFit(lists, overList, active.id, ordersByKey, containersByKey);
      if (reason) {
        showToast(reason, "error");
        revert();
        finish();
        return;
      }
      finalLists = moveBetweenLists(lists, active.id, overList, over.id, false);
      currentList = overList;
    } else {
      finalLists = reorderInList(lists, currentList, active.id, over.id);
    }

    const index = finalLists[currentList].indexOf(active.id);
    setLists(finalLists);

    if (currentList === origin.list && index === origin.index) {
      finish();
      return;
    }

    const result = await call("/container/move-order", token, {
      orderId: idFromKey(active.id),
      containerId: listToContainerId(currentList),
      index,
    });
    if (!result.success) showToast(result.message, "error");

    await fetchBoard();
    finish();
  };

  const handleDragCancel = () => {
    resetDrag();
    revert();
    busyRef.current = false;
  };

  // runs a backend action, shows its message and reloads the board
  const run = async (path, body, successMessage) => {
    const result = await call(path, token, body);
    showToast(successMessage || result.message, result.success ? "success" : "error");
    await fetchBoard();
    return result;
  };

  const removeOrderFromContainer = (order) =>
    run("/container/move-order", { orderId: order.id, containerId: null, index: 0 }, "Order moved back to pending");

  const reopenContainer = (container) => run("/container/reopen", { id: container.id });

  const confirmDeleteContainer = async () => {
    await run("/container/remove", { id: deleting.id });
    setDeleting(null);
  };

  const onFormSaved = (message) => {
    setContainerForm(null);
    showToast(message);
    fetchBoard();
  };

  const onAssigned = (message) => {
    setAssigning(null);
    showToast(message);
    fetchBoard();
  };

  const onAutoFilled = (message) => {
    setAutoFilling(false);
    showToast(message);
    fetchBoard();
  };

  const activeOrder = activeKey ? ordersByKey[activeKey] : null;

  return (
    <div className="flex min-h-screen flex-col lg:h-screen lg:overflow-hidden">
      <header className="flex items-center justify-between gap-3 border-b border-gray-200 px-6 py-3">
        <div>
          <h1 className="text-lg font-semibold tracking-tight text-black">Freight Forward · Worker</h1>
          {workerName && <p className="text-xs text-gray-500">Logged in as {workerName}</p>}
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={fetchBoard} className={btnSecondary}>
            <RefreshCw className="h-4 w-4" />
            <span className="hidden sm:inline">Refresh</span>
          </button>
          <button type="button" onClick={onLogout} className={btnSecondary}>
            <LogOut className="h-4 w-4" />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </header>

      {!data ? (
        <Loading text="Loading board..." />
      ) : (
        <DndContext
          sensors={sensors}
          collisionDetection={collisionDetection}
          onDragStart={handleDragStart}
          onDragOver={handleDragOver}
          onDragEnd={handleDragEnd}
          onDragCancel={handleDragCancel}
        >
          <main className="grid min-h-0 flex-1 gap-4 p-4 lg:grid-cols-3 lg:p-6">
            <Column
              title="Pending Orders"
              count={isFiltered ? `${visiblePending.length} of ${lists[PENDING].length}` : lists[PENDING].length}
              toolbar={
                <RouteFilter
                  filter={filter}
                  onChange={setFilter}
                  origins={origins}
                  destinations={destinations}
                  count={visiblePending.length}
                  onAutoFill={() => setAutoFilling(true)}
                />
              }
            >
              <PendingList
                keys={visiblePending}
                ordersByKey={ordersByKey}
                emptyText={isFiltered ? "No pending orders for this route" : "No pending orders"}
                isOver={overListKey === PENDING && activeKey && findList(lists, activeKey) !== PENDING}
              />
            </Column>

            <Column
              title="My Containers"
              count={openContainers.length}
              action={
                <div className="flex items-center gap-2">
                  <MinimizeAll containers={openContainers} minimized={minimized} onChange={minimizeAll} />
                  <button type="button" onClick={() => setContainerForm({ container: null })} className={btnPrimary}>
                    {/* the columns are narrow on small laptops */}
                    <Plus className="h-4 w-4 lg:max-xl:hidden" />
                    <span className="whitespace-nowrap">
                      Create<span className="lg:max-xl:hidden"> container</span>
                    </span>
                  </button>
                </div>
              }
            >
              {openContainers.length === 0 && (
                <p className="py-8 text-center text-sm text-gray-400">
                  No open containers. Create one, then drag orders into it.
                </p>
              )}

              {openContainers.map((container) => {
                const listKey = containerKey(container.id);
                return (
                  <OpenContainer
                    key={container.id}
                    container={container}
                    listKey={listKey}
                    keys={lists[listKey] || []}
                    ordersByKey={ordersByKey}
                    space={listSpace(lists, listKey, ordersByKey)}
                    isOver={overListKey === listKey && blocked?.listKey !== listKey}
                    blocked={blocked?.listKey === listKey ? blocked.reason : null}
                    minimized={minimized.includes(container.id)}
                    onToggle={toggleMinimized}
                    onEdit={(c) => setContainerForm({ container: c })}
                    onDelete={setDeleting}
                    onAssign={setAssigning}
                    onRemoveOrder={removeOrderFromContainer}
                  />
                );
              })}
            </Column>

            <Column
              title="Completed Containers"
              count={completedContainers.length}
              action={<MinimizeAll containers={completedContainers} minimized={minimized} onChange={minimizeAll} />}
            >
              {completedContainers.length === 0 && (
                <p className="py-8 text-center text-sm text-gray-400">
                  Containers show up here after they are assigned.
                </p>
              )}

              {completedContainers.map((container) => (
                <CompletedContainer
                  key={container.id}
                  container={container}
                  minimized={minimized.includes(container.id)}
                  onToggle={toggleMinimized}
                  onReassign={setAssigning}
                  onReopen={reopenContainer}
                  onRemoveOrder={removeOrderFromContainer}
                />
              ))}
            </Column>
          </main>

          <DragOverlay>{activeOrder ? <OrderCard order={activeOrder} overlay /> : null}</DragOverlay>
        </DndContext>
      )}

      {containerForm && data && (
        <ContainerForm
          token={token}
          container={containerForm.container}
          containerTypes={data.containerTypes}
          onClose={() => setContainerForm(null)}
          onSaved={onFormSaved}
        />
      )}

      {autoFilling && data && (
        <AutoFillModal
          token={token}
          title={`${placeLabel(origins, filter.origin)} → ${placeLabel(destinations, filter.destination)}`}
          orders={visiblePending.map((key) => ordersByKey[key])}
          filter={filter}
          containers={openContainers}
          onClose={() => setAutoFilling(false)}
          onSaved={onAutoFilled}
        />
      )}

      {assigning && data && (
        <AssignModal
          token={token}
          container={assigning}
          companies={data.companies}
          drivers={data.drivers}
          onClose={() => setAssigning(null)}
          onSaved={onAssigned}
        />
      )}

      {deleting && (
        <ConfirmModal
          title="Delete container"
          message={`Delete ${containerName(deleting)}? Its orders go back to the pending column.`}
          onConfirm={confirmDeleteContainer}
          onClose={() => setDeleting(null)}
        />
      )}

      <Toast toast={toast} />
    </div>
  );
};

export default WorkerPanel;
